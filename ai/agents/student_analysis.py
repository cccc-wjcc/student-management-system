"""
学生分析 Agent —— 结合数据库数据 + AI 大模型
"""

from typing import List, Dict, Optional
from sqlalchemy.orm import Session
from ai.llm import llm_client
from ai.prompts import (
    SCORE_ANALYSIS_PROMPT,
    EMPLOYMENT_ADVICE_PROMPT,
    CLASS_REPORT_PROMPT,
    SYSTEM_PROMPT
)
from dao.score_dao import score_dao
from dao.student_dao import student_dao
from dao.class_dao import class_dao
from dao.employment_dao import employment_dao


class StudentAnalysisAgent:
    """学生分析 Agent"""

    def analyze_scores(self, db: Session, student_id: int) -> str:
        """分析学生成绩"""
        student = student_dao.get(db, student_id)
        if not student:
            return "未找到该学生信息"

        scores = score_dao.get_by_student(db, student_id)
        if not scores:
            return "该学生暂无成绩数据"

        score_history = "\n".join([
            f"第{s.exam_order}次考试: {s.score}分" for s in scores
        ])

        class_ = class_dao.get(db, student.class_id) if student.class_id else None

        prompt = SCORE_ANALYSIS_PROMPT.format(
            student_name=student.student_name,
            class_name=class_.class_name if class_ else "未分配",
            score_history=score_history
        )

        messages = [
            {"role": "system", "content": "你是一位资深的教育数据分析师，擅长用数据说话。"},
            {"role": "user", "content": prompt}
        ]
        return llm_client.chat(messages)

    def analyze_employment(self, db: Session, student_id: int) -> str:
        """分析学生就业"""
        student = student_dao.get(db, student_id)
        if not student:
            return "未找到该学生信息"

        employments = employment_dao.list_all(db, student_id=student_id)
        employment_status = "无就业记录"
        if employments:
            emp = employments[0]
            employment_status = f"已入职 {emp.company}，薪资 {emp.salary}"

        prompt = EMPLOYMENT_ADVICE_PROMPT.format(
            student_name=student.student_name,
            age=student.age or "未知",
            major=student.major or "未知",
            education=student.education or "未知",
            native_place=student.native_place or "未知",
            employment_status=employment_status
        )

        messages = [
            {"role": "system", "content": "你是一位专业的职业规划师，经验丰富。"},
            {"role": "user", "content": prompt}
        ]
        return llm_client.chat(messages)

    def generate_class_report(self, db: Session, class_id: int) -> str:
        """生成班级分析报告"""
        from dao.statistic_dao import statistic_dao

        class_ = class_dao.get(db, class_id)
        if not class_:
            return "未找到该班级信息"

        students = student_dao.list_all(db, class_id=class_id)
        stats = statistic_dao.class_student_stats(db)

        # 计算班级统计数据
        class_students = [s for s in students]
        total = len(class_students)
        males = sum(1 for s in class_students if s.gender == "男")
        females = total - males

        top_students = "暂无数据"
        struggling = "暂无数据"

        prompt = CLASS_REPORT_PROMPT.format(
            class_name=class_.class_name,
            student_count=total,
            avg_score="待计算",
            pass_rate="待计算",
            max_score="待计算",
            min_score="待计算",
            gender_ratio=f"{males}:{females}",
            top_students=top_students,
            struggling_students=struggling
        )

        messages = [
            {"role": "system", "content": "你是一位经验丰富的班主任。"},
            {"role": "user", "content": prompt}
        ]
        return llm_client.chat(messages)

    def chat(self, message: str, context: Optional[List[Dict]] = None) -> str:
        """通用 AI 对话"""
        messages = context or []
        if not messages:
            messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        messages.append({"role": "user", "content": message})
        return llm_client.chat(messages)


student_analysis_agent = StudentAnalysisAgent()
