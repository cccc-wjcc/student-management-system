from pydantic import BaseModel
from typing import Optional


class RoleCreate(BaseModel):
    role_name: Optional[str] = None
    job: Optional[str] = None


class RoleUpdate(BaseModel):
    role_name: Optional[str] = None
    job: Optional[str] = None
