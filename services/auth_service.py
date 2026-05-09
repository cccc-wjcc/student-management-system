from typing import Optional, Dict
from sqlalchemy.orm import Session
from dao.user_dao import user_dao
from dao.role_dao import role_dao
from utils.jwt import create_access_token
from utils.password import hash_password


class AuthService:
    """认证与用户管理业务"""

    def login(self, db: Session, username: str, password: str) -> Optional[Dict]:
        """用户登录"""
        user = user_dao.authenticate(db, username, password)
        if not user:
            return None

        # 生成 Token
        token = create_access_token({
            "user_id": user.user_id,
            "username": user.username,
            "role_id": user.role_id
        })

        # 获取角色名
        role_name = role_dao.get_role_name(db, user.role_id) if role_dao else ""

        return {
            "token": token,
            "user_id": user.user_id,
            "username": user.username,
            "role_id": user.role_id,
            "role_name": role_name
        }

    def create_user(self, db: Session, username: str, password: str, role_id: int) -> Optional[Dict]:
        """创建用户"""
        existing = user_dao.get_by_username(db, username)
        if existing:
            return None
        hashed_pwd = hash_password(password)
        user = user_dao.create(db, {
            "username": username,
            "password": hashed_pwd,
            "role_id": role_id
        })
        return user.to_dict()

    def delete_user(self, db: Session, user_id: int) -> bool:
        """删除用户"""
        return user_dao.delete(db, user_id)

    def update_user(self, db: Session, user_id: int, data: Dict) -> Optional[Dict]:
        """更新用户"""
        if "password" in data and data["password"]:
            data["password"] = hash_password(data["password"])
        user = user_dao.update(db, user_id, data)
        return user.to_dict() if user else None

    def get_role_name(self, db: Session, role_id: int) -> str:
        """获取角色名"""
        if role_dao:
            return role_dao.get_role_name(db, role_id) or ""
        return ""


auth_service = AuthService()
