from models.table import Employment
from dao.base import BaseDAO
from schemas.employment import EmploymentCreate, EmploymentUpdate

class EmploymentDAO(BaseDAO[Employment, EmploymentCreate, EmploymentUpdate]):
    def __init__(self):
        super().__init__(model=Employment, deleted_field="employment_is_deleted")
    def get_redundant_info(self, db):
        return [r.to_dict() for r in self.list_all(db)]

employment_dao = EmploymentDAO()