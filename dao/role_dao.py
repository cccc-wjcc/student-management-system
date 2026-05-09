from models.table import Role
from dao.base import BaseDAO
from schemas.role import RoleCreate, RoleUpdate

class RoleDAO(BaseDAO[Role, RoleCreate, RoleUpdate]):
    def __init__(self):
        super().__init__(model=Role, deleted_field="role_is_deleted")
    def get_role_name(self, db, role_id):
        role = self.get(db, role_id, id_field='role_id')
        return role.job if role else ""

role_dao = RoleDAO()