from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from utils.jwt import decode_token
from utils.response import unauthorized
from config.settings import get_settings

settings = get_settings()

# 不需要认证的白名单路径前缀
WHITELIST_PATHS = [
    "/auth/login",
    "/docs",
    "/redoc",
    "/openapi.json",
    "/favicon.ico",
    "/frontend",
]


async def auth_middleware(request: Request, call_next):
    """JWT 认证中间件"""
    path = request.url.path

    # 白名单路径放行
    if any(path.startswith(w) for w in WHITELIST_PATHS):
        return await call_next(request)

    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return unauthorized("缺少 Token")

    token = auth_header.split(" ")[1]
    payload = decode_token(token)

    if payload is None:
        return unauthorized("Token 无效或已过期")

    # 将用户信息注入请求状态
    request.state.user_id = payload.get("user_id")
    request.state.username = payload.get("username")
    request.state.role_id = payload.get("role_id")

    return await call_next(request)
