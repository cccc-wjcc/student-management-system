from pydantic import BaseModel, Field
from typing import Optional


class TeacherCreate(BaseModel):
    teacher_name: str = Field(..., max_length=50)
    gender: Optional[str] = None
    phone: Optional[str] = None
    classes: Optional[str] = None
    role_id: Optional[int] = None


class TeacherUpdate(BaseModel):
    teacher_name: Optional[str] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    classes: Optional[str] = None
    role_id: Optional[int] = None
