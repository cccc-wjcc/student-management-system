from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from dao.teacher_dao import teacher_dao
from schemas.teacher import TeacherCreate, TeacherUpdate


class TeacherService:
    """教师管理业务"""

    def list(self, db: Session, page: int = 1, page_size: int = 20):
        result = teacher_dao.list(db, page=page, page_size=page_size,
                                    order_by="teacher_id", order="desc")
        result["items"] = [t.to_dict() for t in result["items"]]
        return result

    def search(self, db: Session, **kwargs) -> List[Dict]:
        teachers = teacher_dao.search(db, **kwargs)
        return [t.to_dict() for t in teachers]

    def create(self, db: Session, data: TeacherCreate) -> Dict:
        teacher = teacher_dao.create(db, data)
        return teacher.to_dict()

    def update(self, db: Session, teacher_id: int, data: TeacherUpdate) -> Optional[Dict]:
        teacher = teacher_dao.update(db, teacher_id, data)
        return teacher.to_dict() if teacher else None

    def delete(self, db: Session, teacher_id: int) -> bool:
        return teacher_dao.delete(db, teacher_id)


teacher_service = TeacherService()
