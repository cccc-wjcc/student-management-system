from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from services.employment_service import employment_service
from schemas.employment import EmploymentCreate
from utils.response import success, not_found

router = APIRouter(prefix="/employments", tags=["就业管理"])


@router.get("")
async def list_employments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    student_name: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """查询就业信息列表"""
    result = employment_service.list(db, page=page, page_size=page_size,
                                       student_name=student_name)
    return success(result, "查询成功")


@router.post("")
async def create_employment(data: EmploymentCreate, db: Session = Depends(get_db)):
    """新增就业信息"""
    result = employment_service.create(db, data)
    return success(result, "添加成功")


@router.delete("/{emp_id}")
async def delete_employment(emp_id: int, db: Session = Depends(get_db)):
    """删除就业信息"""
    ok = employment_service.delete(db, emp_id)
    if not ok:
        return not_found("就业信息不存在")
    return success(None, "删除成功")


@router.get("/redundant")
async def get_redundant_employment(db: Session = Depends(get_db)):
    """查询就业冗余信息"""
    result = employment_service.get_redundant(db)
    return success(result, "查询成功")
