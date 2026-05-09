"""
沃林学生管理系统 v2.0
企业级架构：routers → services → dao → models → database
"""

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from config.settings import get_settings

# ===== 应用初始化 =====
settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="学生信息管理系统 — 支持成绩/就业/统计/AI智能分析",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ===== CORS 配置 =====
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== 认证中间件 =====
from middleware.auth import auth_middleware
app.middleware("http")(auth_middleware)

# ===== 注册异常处理器 =====
from middleware.error_handler import global_exception_handler, http_exception_handler
from fastapi.exceptions import HTTPException

app.add_exception_handler(Exception, global_exception_handler)
app.add_exception_handler(HTTPException, http_exception_handler)

# ===== 注册路由 =====
from routers import (
    auth, students, teachers, classes, scores, employment, statistics, users, ai_router
)

app.include_router(auth.router)
app.include_router(students.router, tags=["学生管理"])
app.include_router(teachers.router, tags=["教师管理"])
app.include_router(classes.router, tags=["班级管理"])
app.include_router(scores.router, tags=["成绩管理"])
app.include_router(employment.router, tags=["就业管理"])
app.include_router(statistics.router, tags=["统计分析"])
app.include_router(users.router, tags=["用户管理"])
app.include_router(ai_router.router, tags=["AI 智能分析"])

# ===== 静态文件挂载 =====
app.mount("/frontend", StaticFiles(directory="frontend"), name="frontend")


# ===== 启动入口 =====
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )
