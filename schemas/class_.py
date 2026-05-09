from pydantic import BaseModel, Field
from typing import Optional


class ClassCreate(BaseModel):
    class_name: str = Field(..., max_length=100)
    start_time: Optional[str] = None
    teacher_id: Optional[int] = None
    head_teacher_id: Optional[int] = None


class ClassUpdate(BaseModel):
    class_name: Optional[str] = None
    start_time: Optional[str] = None
    teacher_id: Optional[int] = None
    head_teacher_id: Optional[int] = None
