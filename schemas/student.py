from pydantic import BaseModel, Field
from typing import Optional


class StudentCreate(BaseModel):
    student_name: str = Field(..., max_length=50)
    gender: Optional[str] = None
    age: Optional[int] = Field(None, ge=0, le=150)
    class_id: Optional[int] = None
    native_place: Optional[str] = None
    school: Optional[str] = None
    major: Optional[str] = None
    education: Optional[str] = None
    admission_time: Optional[str] = None
    graduation_time: Optional[str] = None
    counselor_id: Optional[int] = None
    role_id: Optional[int] = None


class StudentUpdate(BaseModel):
    student_name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = Field(None, ge=0, le=150)
    class_id: Optional[int] = None
    native_place: Optional[str] = None
    school: Optional[str] = None
    major: Optional[str] = None
    education: Optional[str] = None
    admission_time: Optional[str] = None
    graduation_time: Optional[str] = None
    counselor_id: Optional[int] = None
    role_id: Optional[int] = None


class StudentSearch(BaseModel):
    """多关键词搜索"""
    student_name: Optional[str] = None
    gender: Optional[str] = None
    native_place: Optional[str] = None
    school: Optional[str] = None
    major: Optional[str] = None
    education: Optional[str] = None
