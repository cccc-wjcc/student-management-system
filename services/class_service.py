from typing import Dict, Optional
from sqlalchemy.orm import Session
from dao.class_dao import class_dao
from schemas.class_ import ClassCreate, ClassUpdate


class ClassService:
    """班级管理业务"""

    def list(self, db: Session, page: int = 1, page_size: int = 20):
        result = class_dao.list(db, page=page, page_size=page_size,
                                  order_by="class_id", order="desc")
        result["items"] = [c.to_dict() for c in result["items"]]
        return result

    def get(self, db: Session, class_id: int) -> Optional[Dict]:
        cls = class_dao.get(db, class_id)
        return cls.to_dict() if cls else None

    def create(self, db: Session, data: ClassCreate) -> Dict:
        cls = class_dao.create(db, data)
        return cls.to_dict()

    def update(self, db: Session, class_id: int, data: ClassUpdate) -> Optional[Dict]:
        cls = class_dao.update(db, class_id, data)
        return cls.to_dict() if cls else None

    def delete(self, db: Session, class_id: int) -> bool:
        return class_dao.delete(db, class_id)


class_service = ClassService()
