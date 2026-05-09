from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from dao.student_dao import student_dao
from schemas.student import StudentCreate, StudentUpdate, StudentSearch


class StudentService:
    """学生管理业务"""

    def list(self, db: Session, page: int = 1, page_size: int = 20, **filters):
        """分页查询学生"""
        result = student_dao.list(db, page=page, page_size=page_size,
                                    order_by="student_id", order="desc", **filters)
        result["items"] = [s.to_dict() for s in result["items"]]
        return result

    def get(self, db: Session, student_id: int) -> Optional[Dict]:
        """获取单个学生"""
        student = student_dao.get(db, student_id)
        return student.to_dict() if student else None

    def create(self, db: Session, data: StudentCreate) -> Dict:
        """新增学生"""
        student = student_dao.create(db, data)
        return student.to_dict()

    def update(self, db: Session, student_id: int, data: StudentUpdate) -> Optional[Dict]:
        """更新学生"""
        student = student_dao.update(db, student_id, data)
        return student.to_dict() if student else None

    def delete(self, db: Session, student_id: int) -> bool:
        """删除学生（逻辑删除）"""
        return student_dao.delete(db, student_id)

    def multi_query(self, db: Session, params: StudentSearch) -> List[Dict]:
        """多关键词查询"""
        students = student_dao.multi_query(db, **params.model_dump(exclude_none=True))
        return [s.to_dict() for s in students]


student_service = StudentService()
