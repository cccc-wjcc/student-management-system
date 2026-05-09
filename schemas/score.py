from pydantic import BaseModel, Field
from typing import Optional


class ScoreCreate(BaseModel):
    class_id: int
    student_id: int
    exam_order: int = Field(..., ge=1, description="考试次序")
    score: float = Field(..., ge=0, le=100, description="成绩分数")


class ScoreUpdate(BaseModel):
    class_id: Optional[int] = None
    student_id: Optional[int] = None
    exam_order: Optional[int] = None
    score: Optional[float] = Field(None, ge=0, le=100)
