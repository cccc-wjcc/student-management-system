from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from services.score_service import score_service
from schemas.score import ScoreCreate, ScoreUpdate
from utils.response import success, not_found

router = APIRouter(prefix="/scores", tags=["成绩管理"])


@router.post("")
async def create_score(data: ScoreCreate, db: Session = Depends(get_db)):
    """录入成绩"""
    result = score_service.create(db, data)
    return success(result, "录入成功")


@router.put("/{score_id}")
async def update_score(score_id: int, data: ScoreUpdate, db: Session = Depends(get_db)):
    """修改成绩"""
    result = score_service.update(db, score_id, data)
    if not result:
        return not_found("成绩记录不存在")
    return success(result, "修改成功")


@router.delete("/{score_id}")
async def delete_score(score_id: int, db: Session = Depends(get_db)):
    """删除成绩"""
    ok = score_service.delete(db, score_id)
    if not ok:
        return not_found("成绩记录不存在")
    return success(None, "删除成功")


@router.get("/student/{student_id}")
async def get_scores_by_student(student_id: int, db: Session = Depends(get_db)):
    """按学生查询成绩"""
    result = score_service.get_by_student(db, student_id)
    return success(result, "查询成功")


@router.get("/class/{class_id}")
async def get_scores_by_class(
    class_id: int,
    exam_order: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """按班级查询成绩（含平均分）"""
    result = score_service.get_by_class(db, class_id, exam_order)
    return success(result, "查询成功")
