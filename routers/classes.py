from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from services.class_service import class_service
from schemas.class_ import ClassCreate, ClassUpdate
from utils.response import success, not_found

router = APIRouter(prefix="/classes", tags=["班级管理"])


@router.get("")
async def list_classes(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """分页查询班级列表"""
    result = class_service.list(db, page=page, page_size=page_size)
    return success(result, "查询成功")


@router.get("/{class_id}")
async def get_class(class_id: int, db: Session = Depends(get_db)):
    """获取班级详情"""
    result = class_service.get(db, class_id)
    if not result:
        return not_found("班级不存在")
    return success(result)


@router.post("")
async def create_class(data: ClassCreate, db: Session = Depends(get_db)):
    """创建班级"""
    result = class_service.create(db, data)
    return success(result, "创建成功")


@router.put("/{class_id}")
async def update_class(class_id: int, data: ClassUpdate, db: Session = Depends(get_db)):
    """更新班级信息"""
    result = class_service.update(db, class_id, data)
    if not result:
        return not_found("班级不存在")
    return success(result, "更新成功")


@router.delete("/{class_id}")
async def delete_class(class_id: int, db: Session = Depends(get_db)):
    """删除班级"""
    ok = class_service.delete(db, class_id)
    if not ok:
        return not_found("班级不存在")
    return success(None, "删除成功")
