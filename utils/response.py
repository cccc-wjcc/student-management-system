from typing import Any, Optional, List
from fastapi.responses import JSONResponse


def success(data: Any = None, message: str = "操作成功") -> JSONResponse:
    """成功响应"""
    return JSONResponse(
        content={
            "code": 0,
            "message": message,
            "data": data
        }
    )


def fail(message: str = "操作失败", code: int = -1, data: Any = None) -> JSONResponse:
    """失败响应"""
    return JSONResponse(
        content={
            "code": code,
            "message": message,
            "data": data
        }
    )


def page_data(items: List[Any], total: int, page: int, page_size: int, **extra) -> dict:
    """分页数据格式"""
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
        **extra
    }


def unauthorized(message: str = "未登录或 Token 已过期") -> JSONResponse:
    """未授权响应"""
    return JSONResponse(
        status_code=401,
        content={"code": 401, "message": message, "data": None}
    )


def forbidden(message: str = "权限不足") -> JSONResponse:
    """禁止访问响应"""
    return JSONResponse(
        status_code=403,
        content={"code": 403, "message": message, "data": None}
    )


def not_found(message: str = "资源不存在") -> JSONResponse:
    """资源不存在响应"""
    return JSONResponse(
        status_code=404,
        content={"code": 404, "message": message, "data": None}
    )


def bad_request(message: str = "请求参数错误", data: Any = None) -> JSONResponse:
    """错误请求响应"""
    return JSONResponse(
        status_code=400,
        content={"code": 400, "message": message, "data": data}
    )
