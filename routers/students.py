from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from services.student_service import student_service
from schemas.student import StudentCreate, StudentUpdate, StudentSearch
from utils.response import success, fail, not_found

router = APIRouter(prefix="/students", tags=["学生管理"])


@router.get("")
async def list_students(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    student_name: Optional[str] = None,
    gender: Optional[str] = None,
    class_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """分页查询学生列表"""
    result = student_service.list(db, page=page, page_size=page_size,
                                    student_name=student_name,
                                    gender=gender, class_id=class_id)
    return success(result, "查询成功")


@router.get("/{student_id}")
async def get_student(student_id: int, db: Session = Depends(get_db)):
    """获取单个学生"""
    data = student_service.get(db, student_id)
    if not data:
        return not_found("学生不存在")
    return success(data)


@router.post("")
async def create_student(data: StudentCreate, db: Session = Depends(get_db)):
    """新增学生"""
    result = student_service.create(db, data)
    return success(result, "添加成功")


@router.put("/{student_id}")
async def update_student(student_id: int, data: StudentUpdate, db: Session = Depends(get_db)):
    """更新学生信息"""
    result = student_service.update(db, student_id, data)
    if not result:
        return not_found("学生不存在")
    return success(result, "更新成功")


@router.delete("/{student_id}")
async def delete_student(student_id: int, db: Session = Depends(get_db)):
    """删除学生"""
    ok = student_service.delete(db, student_id)
    if not ok:
        return not_found("学生不存在")
    return success(None, "删除成功")


@router.post("/search")
async def search_students(params: StudentSearch, db: Session = Depends(get_db)):
    """多关键词搜索学生"""
    result = student_service.multi_query(db, params)
    return success(result, "查询成功")
