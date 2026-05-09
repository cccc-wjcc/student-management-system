from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from services.teacher_service import teacher_service
from schemas.teacher import TeacherCreate, TeacherUpdate
from utils.response import success, not_found

router = APIRouter(prefix="/teachers", tags=["教师管理"])


@router.get("")
async def list_teachers(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """分页查询教师列表"""
    result = teacher_service.list(db, page=page, page_size=page_size)
    return success(result, "查询成功")


@router.post("/search")
async def search_teachers(
    teacher_name: Optional[str] = None,
    gender: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """按条件搜索教师"""
    result = teacher_service.search(db, teacher_name=teacher_name, gender=gender)
    return success(result, "查询成功")


@router.post("")
async def create_teacher(data: TeacherCreate, db: Session = Depends(get_db)):
    """新增教师"""
    result = teacher_service.create(db, data)
    return success(result, "添加成功")


@router.put("/{teacher_id}")
async def update_teacher(teacher_id: int, data: TeacherUpdate, db: Session = Depends(get_db)):
    """更新教师"""
    result = teacher_service.update(db, teacher_id, data)
    if not result:
        return not_found("教师不存在")
    return success(result, "更新成功")


@router.delete("/{teacher_id}")
async def delete_teacher(teacher_id: int, db: Session = Depends(get_db)):
    """删除教师"""
    ok = teacher_service.delete(db, teacher_id)
    if not ok:
        return not_found("教师不存在")
    return success(None, "删除成功")
