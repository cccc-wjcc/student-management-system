from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from dao.employment_dao import employment_dao
from schemas.employment import EmploymentCreate, EmploymentUpdate


class EmploymentService:
    """就业管理业务"""

    def list(self, db: Session, page: int = 1, page_size: int = 20, **filters):
        result = employment_dao.list(db, page=page, page_size=page_size,
                                       order_by="employment_id", order="desc", **filters)
        result["items"] = [e.to_dict() for e in result["items"]]
        return result

    def create(self, db: Session, data: EmploymentCreate) -> Dict:
        emp = employment_dao.create(db, data)
        return emp.to_dict()

    def delete(self, db: Session, emp_id: int) -> bool:
        return employment_dao.delete(db, emp_id)

    def get_redundant(self, db: Session) -> List[Dict]:
        return employment_dao.get_redundant_info(db)


employment_service = EmploymentService()
