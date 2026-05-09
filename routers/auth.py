from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas.common import LoginRequest
from services.auth_service import auth_service
from utils.response import success, fail, unauthorized
from middleware.auth import auth_middleware

router = APIRouter(prefix="/auth", tags=["认证管理"])


@router.post("/login")
async def login(req: LoginRequest, db: Session = Depends(get_db)):
    """用户登录"""
    result = auth_service.login(db, req.username, req.password)
    if not result:
        return unauthorized("用户名或密码错误")
    return success(result, "登录成功")
