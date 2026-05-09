from pydantic import BaseModel, Field
from typing import Optional


class EmploymentCreate(BaseModel):
    student_id: int
    student_name: str = Field(..., max_length=50)
    class_id: int
    class_name: str = Field(..., max_length=100)
    open_time: Optional[str] = None
    offer_time: Optional[str] = None
    company: Optional[str] = None
    salary: Optional[float] = Field(None, ge=0)


class EmploymentUpdate(BaseModel):
    student_name: Optional[str] = None
    class_name: Optional[str] = None
    open_time: Optional[str] = None
    offer_time: Optional[str] = None
    company: Optional[str] = None
    salary: Optional[float] = Field(None, ge=0)
