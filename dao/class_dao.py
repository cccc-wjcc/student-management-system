from models.table import Class
from dao.base import BaseDAO
from schemas.class_ import ClassCreate, ClassUpdate

class ClassDAO(BaseDAO[Class, ClassCreate, ClassUpdate]):
    def __init__(self):
        super().__init__(model=Class, deleted_field="class_is_deleted")

class_dao = ClassDAO()