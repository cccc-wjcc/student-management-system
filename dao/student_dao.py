from models.table import Student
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