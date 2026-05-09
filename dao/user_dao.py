from models.table import User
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