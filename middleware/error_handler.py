import traceback
import uuid
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from config.settings import get_settings

settings = get_settings()


async def global_exception_handler(request: Request, exc: Exception):
    """全局异常处理器"""
    error_id = uuid.uuid4().hex[:8]

    print(f"[{error_id}] 服务器错误: {request.method} {request.url.path}")
    print(traceback.format_exc())

    return JSONResponse(
        status_code=500,
        content={
            "code": -1,
            "message": "服务器内部错误",
            "error_id": error_id,
            "detail": str(exc) if settings.DEBUG else None
        }
    )


async def http_exception_handler(request: Request, exc: HTTPException):
    """HTTP 异常处理器"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "code": exc.status_code,
            "message": exc.detail
        }
    )
