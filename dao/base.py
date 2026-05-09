from typing import TypeVar, Generic, Optional, List, Any, Dict
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import asc, desc, text

ModelType = TypeVar("ModelType")
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)

class BaseDAO(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    def __init__(self, model, deleted_field=None):
        self.model = model; self.deleted_field = deleted_field

    def _not_deleted_filter(self, query):
        if self.deleted_field and hasattr(self.model, self.deleted_field):
            return query.filter(getattr(self.model, self.deleted_field) == 0)
        return query

    def get(self, db, id, id_field=None):
        query = db.query(self.model)
        if not id_field:
            id_field = self.model.__table__.primary_key.columns.keys()[0]
        return self._not_deleted_filter(query.filter(getattr(self.model, id_field) == id)).first()

    def get_by_field(self, db, field, value):
        return self._not_deleted_filter(db.query(self.model).filter(getattr(self.model, field) == value)).first()

    def list(self, db, *, page=1, page_size=20, order_by=None, order="desc", **filters):
        query = db.query(self.model)
        query = self._not_deleted_filter(query)
        for f, v in filters.items():
            if v is not None and v != "":
                col = getattr(self.model, f, None)
                if col:
                    query = query.filter(col.like(f"%{v}%") if isinstance(v, str) and "%" in v else col == v)
        if order_by:
            of = desc if order == "desc" else asc
            sc = getattr(self.model, order_by, None)
            if sc: query = query.order_by(of(sc))
        total = query.count()
        items = query.offset((page-1)*page_size).limit(page_size).all()
        return {"items": items, "total": total, "page": page, "page_size": page_size,
                "total_pages": (total+page_size-1)//page_size if total > 0 else 0}

    def list_all(self, db, **filters):
        query = self._not_deleted_filter(db.query(self.model))
        for f, v in filters.items():
            if v is not None and v != "":
                col = getattr(self.model, f, None)
                if col: query = query.filter(col == v)
        return query.all()

    def create(self, db, obj_in):
        obj_data = obj_in if isinstance(obj_in, dict) else obj_in.model_dump(exclude_unset=True)
        db_obj = self.model(**obj_data)
        db.add(db_obj); db.commit(); db.refresh(db_obj)
        return db_obj

    def update(self, db, id, obj_in, id_field=None):
        db_obj = self.get(db, id, id_field)
        if not db_obj: return None
        obj_data = obj_in if isinstance(obj_in, dict) else obj_in.model_dump(exclude_unset=True)
        for f, v in obj_data.items():
            if v is not None: setattr(db_obj, f, v)
        db.commit(); db.refresh(db_obj); return db_obj

    def delete(self, db, id, id_field=None, hard=False):
        db_obj = self.get(db, id, id_field)
        if not db_obj: return False
        if hard: db.delete(db_obj)
        else:
            if self.deleted_field and hasattr(self.model, self.deleted_field):
                setattr(db_obj, self.deleted_field, 1)
            else: db.delete(db_obj)
        db.commit(); return True

    def execute_raw(self, db, sql, params=None):
        return db.execute(text(sql), params or {}).fetchall()