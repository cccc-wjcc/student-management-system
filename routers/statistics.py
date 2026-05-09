from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from services.statistic_service import statistic_service
from utils.response import success

router = APIRouter(prefix="/statistics", tags=["统计分析"])


@router.get("/age-greater-than")
async def age_greater_than(age: int = Query(..., ge=0), db: Session = Depends(get_db)):
    """统计年龄大于指定值的学生"""
    result = statistic_service.age_greater_than(db, age)
    return success(result, "查询成功")


@router.get("/class-stats")
async def class_student_stats(db: Session = Depends(get_db)):
    """班级人数/男女统计"""
    result = statistic_service.class_student_stats(db)
    return success(result, "查询成功")


@router.get("/score-above")
async def score_above(
    exam_order: int = Query(..., ge=1),
    score: float = Query(..., ge=0, le=100),
    db: Session = Depends(get_db)
):
    """查询某次考试分数不低于指定值的学生"""
    result = statistic_service.score_above(db, exam_order, score)
    return success(result, "查询成功")


@router.get("/failing-students")
async def failing_students(
    count: int = Query(1, ge=1),
    db: Session = Depends(get_db)
):
    """查询挂科超过指定次数的学生"""
    result = statistic_service.failing_students(db, count)
    return success(result, "查询成功")


@router.get("/class-rank")
async def class_avg_rank(
    exam_order: int = Query(..., ge=1),
    db: Session = Depends(get_db)
):
    """按考试平均分给班级排名"""
    result = statistic_service.class_avg_rank(db, exam_order)
    return success(result, "查询成功")


@router.get("/salary-top")
async def salary_top(
    top_n: int = Query(5, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """薪资排名前 N"""
    result = statistic_service.salary_top(db, top_n)
    return success(result, "查询成功")


@router.get("/employment-duration")
async def employment_duration(db: Session = Depends(get_db)):
    """每个学生就业时长"""
    result = statistic_service.employment_duration(db)
    return success(result, "查询成功")


@router.get("/class-avg-duration")
async def class_avg_duration(db: Session = Depends(get_db)):
    """班级平均就业时长"""
    result = statistic_service.class_avg_duration(db)
    return success(result, "查询成功")
