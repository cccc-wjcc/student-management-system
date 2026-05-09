from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas.ai import AIChatRequest, AIAnalysisRequest
from services.ai_service import ai_service
from utils.response import success, fail
from config.settings import get_settings

router = APIRouter(prefix="/ai", tags=["AI 智能分析"])
settings = get_settings()


@router.post("/chat")
async def ai_chat(req: AIChatRequest):
    """AI 通用对话"""
    result = ai_service.chat(req.message, req.conversation_id)
    return success({
        "conversation_id": req.conversation_id or "new",
        "content": result,
        "reply": result
    }, "AI 回复成功")


@router.post("/analyze")
async def ai_analyze(req: AIAnalysisRequest, db: Session = Depends(get_db)):
    """AI 智能分析（成绩/就业/班级报告）"""
    result = ai_service.analyze(db, req.analysis_type, req.target_id)
    return success({
        "analysis_type": req.analysis_type,
        "target_id": req.target_id,
        "content": result
    }, "分析完成")


@router.get("/status")
async def ai_status():
    """查看 AI 服务状态"""
    has_key = bool(settings.AI_API_KEY and settings.AI_API_KEY != "sk-your-api-key-here")
    return success({
        "provider": settings.AI_PROVIDER,
        "model": settings.AI_MODEL,
        "configured": has_key,
        "status": "已配置" if has_key else "模拟模式（需配置 API Key）"
    }, "查询成功")
