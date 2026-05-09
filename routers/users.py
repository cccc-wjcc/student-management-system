from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas.user import UserCreate, UserUpdate
from services.auth_service import auth_service
from utils.response import success, fail, not_found

router = APIRouter(prefix="/users", tags=["用户管理"])


@router.post("")
async def create_user(data: UserCreate, db: Session = Depends(get_db)):
    """创建用户"""
    result = auth_service.create_user(db, data.username, data.password, data.role_id)
    if not result:
        return fail("用户名已存在")
    return success(result, "创建成功")


@router.put("/{user_id}")
async def update_user(user_id: int, data: UserUpdate, db: Session = Depends(get_db)):
    """更新用户"""
    result = auth_service.update_user(db, user_id, data.model_dump(exclude_unset=True))
    if not result:
        return not_found("用户不存在")
    return success(result, "更新成功")


@router.delete("/{user_id}")
async def delete_user(user_id: int, db: Session = Depends(get_db)):
    """删除用户"""
    ok = auth_service.delete_user(db, user_id)
    if not ok:
        return not_found("用户不存在")
    return success(None, "删除成功")
