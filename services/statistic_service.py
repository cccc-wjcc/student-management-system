from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from dao.statistic_dao import statistic_dao


class StatisticService:
    """统计分析业务"""

    def age_greater_than(self, db: Session, age: int) -> List[Dict]:
        return statistic_dao.age_greater_than(db, age)

    def class_student_stats(self, db: Session) -> Dict:
        return statistic_dao.class_student_stats(db)

    def score_above(self, db: Session, exam_order: int, score: float) -> List[Dict]:
        return statistic_dao.score_above(db, exam_order, score)

    def failing_students(self, db: Session, count: int) -> List[Dict]:
        return statistic_dao.failing_students(db, count)

    def class_avg_rank(self, db: Session, exam_order: int) -> List[Dict]:
        return statistic_dao.class_avg_rank(db, exam_order)

    def salary_top(self, db: Session, top_n: int = 5) -> List[Dict]:
        return statistic_dao.salary_top(db, top_n)

    def employment_duration(self, db: Session) -> List[Dict]:
        return statistic_dao.employment_duration(db)

    def class_avg_duration(self, db: Session) -> List[Dict]:
        return statistic_dao.class_avg_duration(db)


statistic_service = StatisticService()
