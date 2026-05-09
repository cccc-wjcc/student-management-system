from models.table import Teacher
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