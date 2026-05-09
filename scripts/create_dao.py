"""重建 dao/ 目录"""
import os

base = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'dao')
os.makedirs(base, exist_ok=True)

# __init__.py
open(os.path.join(base, '__init__.py'), 'w').close()

files = {
    'base.py': """from typing import TypeVar, Generic, Optional, List, Any, Dict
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
""",

    'user_dao.py': """from models.table import User
from dao.base import BaseDAO
from schemas.user import UserCreate, UserUpdate
from utils.password import verify_password

class UserDAO(BaseDAO[User, UserCreate, UserUpdate]):
    def __init__(self):
        super().__init__(model=User, deleted_field="user_is_deleted")
    def get_by_username(self, db, username):
        return self.get_by_field(db, "username", username)
    def authenticate(self, db, username, password):
        user = self.get_by_username(db, username)
        if not user: return None
        if user.password.startswith(("$2b$", "$2a$")):
            return user if verify_password(password, user.password) else None
        return user if user.password == password else None

user_dao = UserDAO()
""",

    'student_dao.py': """from models.table import Student
from dao.base import BaseDAO
from schemas.student import StudentCreate, StudentUpdate

class StudentDAO(BaseDAO[Student, StudentCreate, StudentUpdate]):
    def __init__(self):
        super().__init__(model=Student, deleted_field="student_is_deleted")
    def multi_query(self, db, **kwargs):
        query = db.query(Student)
        for f, v in kwargs.items():
            if v and hasattr(Student, f):
                query = query.filter(getattr(Student, f).like(f"%{v}%"))
        return query.filter(Student.student_is_deleted == 0).all()

student_dao = StudentDAO()
""",

    'teacher_dao.py': """from models.table import Teacher
from dao.base import BaseDAO
from schemas.teacher import TeacherCreate, TeacherUpdate

class TeacherDAO(BaseDAO[Teacher, TeacherCreate, TeacherUpdate]):
    def __init__(self):
        super().__init__(model=Teacher, deleted_field="teacher_is_deleted")
    def search(self, db, **kwargs):
        query = db.query(Teacher)
        for f, v in kwargs.items():
            if v and hasattr(Teacher, f):
                query = query.filter(getattr(Teacher, f).like(f"%{v}%"))
        return query.filter(Teacher.teacher_is_deleted == 0).all()

teacher_dao = TeacherDAO()
""",

    'class_dao.py': """from models.table import Class
from dao.base import BaseDAO
from schemas.class_ import ClassCreate, ClassUpdate

class ClassDAO(BaseDAO[Class, ClassCreate, ClassUpdate]):
    def __init__(self):
        super().__init__(model=Class, deleted_field="class_is_deleted")

class_dao = ClassDAO()
""",

    'score_dao.py': """from sqlalchemy import func
from models.table import Score, Student, Class
from dao.base import BaseDAO
from schemas.score import ScoreCreate, ScoreUpdate

class ScoreDAO(BaseDAO[Score, ScoreCreate, ScoreUpdate]):
    def __init__(self):
        super().__init__(model=Score, deleted_field="score_is_deleted")

    def get_by_student(self, db, student_id):
        return db.query(Score).filter(Score.student_id == student_id, Score.score_is_deleted == 0).order_by(Score.exam_order).all()

    def get_by_class(self, db, class_id, exam_order=None):
        q = db.query(Score, Student.student_name, Class.class_name).join(Student, Score.student_id == Student.student_id).join(Class, Score.class_id == Class.class_id).filter(Score.class_id == class_id, Score.score_is_deleted == 0)
        if exam_order: q = q.filter(Score.exam_order == exam_order)
        return [{"score_id": s[0].score_id, "student_id": s[0].student_id, "student_name": s[1], "class_id": s[0].class_id, "class_name": s[2], "exam_order": s[0].exam_order, "score": s[0].score} for s in q.all()]

    def get_class_avg(self, db, class_id, exam_order=None):
        q = db.query(func.avg(Score.score)).filter(Score.class_id == class_id, Score.score_is_deleted == 0)
        if exam_order: q = q.filter(Score.exam_order == exam_order)
        return q.scalar() or 0

score_dao = ScoreDAO()
""",

    'employment_dao.py': """from models.table import Employment
from dao.base import BaseDAO
from schemas.employment import EmploymentCreate, EmploymentUpdate

class EmploymentDAO(BaseDAO[Employment, EmploymentCreate, EmploymentUpdate]):
    def __init__(self):
        super().__init__(model=Employment, deleted_field="employment_is_deleted")
    def get_redundant_info(self, db):
        return [r.to_dict() for r in self.list_all(db)]

employment_dao = EmploymentDAO()
""",

    'statistic_dao.py': """from sqlalchemy import text

class StatisticDAO:
    def age_greater_than(self, db, age):
        return [r._asdict() for r in db.execute(text(\"\"\"SELECT s.student_id,s.student_name,s.gender,s.age,c.class_name FROM table_student s LEFT JOIN table_class c ON s.class_id=c.class_id WHERE s.age>:age AND s.student_is_deleted=0 ORDER BY s.age ASC\"\"\"), {\"age\": age}).fetchall()]
    def class_student_stats(self, db):
        r1 = db.execute(text(\"\"\"SELECT c.class_name,COUNT(s.student_id) student_count FROM table_class c LEFT JOIN table_student s ON c.class_id=s.class_id AND s.student_is_deleted=0 WHERE c.class_is_deleted=0 GROUP BY c.class_id\"\"\")).fetchall()
        r2 = db.execute(text(\"\"\"SELECT c.class_name,s.gender,COUNT(*) count FROM table_class c JOIN table_student s ON c.class_id=s.class_id WHERE c.class_is_deleted=0 AND s.student_is_deleted=0 GROUP BY c.class_name,s.gender\"\"\")).fetchall()
        return {\"class_counts\": [r._asdict() for r in r1], \"gender_stats\": [r._asdict() for r in r2]}
    def score_above(self, db, exam_order, score):
        return [r._asdict() for r in db.execute(text(\"\"\"SELECT s.student_id,s.student_name,c.class_name,sc.score FROM table_score sc JOIN table_student s ON sc.student_id=s.student_id JOIN table_class c ON sc.class_id=c.class_id WHERE sc.exam_order=:eo AND sc.score>=:sc AND sc.score_is_deleted=0 ORDER BY sc.score DESC\"\"\"), {\"eo\": exam_order, \"sc\": score}).fetchall()]
    def failing_students(self, db, count):
        return [r._asdict() for r in db.execute(text(\"\"\"SELECT s.student_id,s.student_name,c.class_name,COUNT(*) fail_count FROM table_score sc JOIN table_student s ON sc.student_id=s.student_id JOIN table_class c ON sc.class_id=c.class_id WHERE sc.score<60 AND sc.score_is_deleted=0 GROUP BY s.student_id HAVING fail_count>:cnt ORDER BY fail_count DESC\"\"\"), {\"cnt\": count}).fetchall()]
    def class_avg_rank(self, db, exam_order):
        return [r._asdict() for r in db.execute(text(\"\"\"SELECT c.class_id,c.class_name,AVG(sc.score) avg_score FROM table_score sc JOIN table_class c ON sc.class_id=c.class_id WHERE sc.exam_order=:eo AND sc.score_is_deleted=0 GROUP BY c.class_id ORDER BY avg_score DESC\"\"\"), {\"eo\": exam_order}).fetchall()]
    def salary_top(self, db, top_n=5):
        return [r._asdict() for r in db.execute(text(\"\"\"SELECT e.student_name,c.class_name,e.company,e.salary FROM table_employment e LEFT JOIN table_class c ON e.class_id=c.class_id WHERE e.employment_is_deleted=0 ORDER BY e.salary DESC LIMIT :n\"\"\"), {\"n\": top_n}).fetchall()]
    def employment_duration(self, db):
        return [r._asdict() for r in db.execute(text(\"\"\"SELECT e.student_name,c.class_name,e.open_time,e.offer_time,DATEDIFF(e.offer_time,e.open_time) duration_days FROM table_employment e LEFT JOIN table_class c ON e.class_id=c.class_id WHERE e.employment_is_deleted=0 AND e.open_time IS NOT NULL AND e.offer_time IS NOT NULL ORDER BY duration_days ASC\"\"\")).fetchall()]
    def class_avg_duration(self, db):
        return [r._asdict() for r in db.execute(text(\"\"\"SELECT c.class_name,AVG(DATEDIFF(e.offer_time,e.open_time)) avg_duration FROM table_employment e JOIN table_class c ON e.class_id=c.class_id WHERE e.employment_is_deleted=0 AND e.open_time IS NOT NULL AND e.offer_time IS NOT NULL GROUP BY c.class_id ORDER BY avg_duration ASC\"\"\")).fetchall()]

statistic_dao = StatisticDAO()
""",

    'role_dao.py': """from models.table import Role
from dao.base import BaseDAO
from schemas.role import RoleCreate, RoleUpdate

class RoleDAO(BaseDAO[Role, RoleCreate, RoleUpdate]):
    def __init__(self):
        super().__init__(model=Role, deleted_field="role_is_deleted")
    def get_role_name(self, db, role_id):
        role = self.get(db, role_id, id_field='role_id')
        return role.job if role else ""

role_dao = RoleDAO()
""",
}

for name, content in files.items():
    filepath = os.path.join(base, name)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content.strip())
    print(f'  Created: {name}')

print(f'✅ dao/ 目录重建完成，共 {len(files)} 个文件')
