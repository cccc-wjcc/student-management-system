from pydantic import BaseModel, Field
from typing import Optional, List, Any


class AIChatRequest(BaseModel):
    """AI 对话请求"""
    message: str = Field(..., min_length=1, max_length=5000, description="用户消息")
    conversation_id: Optional[str] = Field(None, description="会话ID，用于多轮对话")
    temperature: Optional[float] = Field(default=0.7, ge=0, le=2)
    max_tokens: Optional[int] = Field(default=2048, ge=1, le=8192)


class AIAnalysisRequest(BaseModel):
    """AI 分析请求"""
    analysis_type: str = Field(
        ..., description="分析类型：score_analysis/employment_advice/class_report/student_profile"
    )
    target_id: int = Field(..., description="目标ID（学生ID/班级ID等）")


class AIResponse(BaseModel):
    """AI 响应"""
    conversation_id: str
    content: str
    finish_reason: str = "stop"
