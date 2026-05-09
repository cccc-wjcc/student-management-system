"""
AI 服务 —— 调用 AI Agent 与 LLM 进行智能分析
"""

from typing import Optional
from sqlalchemy.orm import Session
from ai.agents.student_analysis import student_analysis_agent


class AIService:
    """AI 业务服务"""

    def analyze(self, db: Session, analysis_type: str, target_id: int) -> str:
        """
        执行 AI 分析
        :param analysis_type: score_analysis / employment_advice / class_report / chat
        :param target_id: 目标ID
        """
        if analysis_type == "score_analysis":
            return student_analysis_agent.analyze_scores(db, target_id)
        elif analysis_type == "employment_advice":
            return student_analysis_agent.analyze_employment(db, target_id)
        elif analysis_type == "class_report":
            return student_analysis_agent.generate_class_report(db, target_id)
        else:
            return f"未知的分析类型: {analysis_type}"

    def chat(self, message: str, conversation_id: Optional[str] = None) -> str:
        """AI 对话"""
        return student_analysis_agent.chat(message)


ai_service = AIService()
