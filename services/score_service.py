from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from dao.score_dao import score_dao
from schemas.score import ScoreCreate, ScoreUpdate


class ScoreService:
    """成绩管理业务"""

    def create(self, db: Session, data: ScoreCreate) -> Dict:
        score = score_dao.create(db, data)
        return score.to_dict()

    def update(self, db: Session, score_id: int, data: ScoreUpdate) -> Optional[Dict]:
        score = score_dao.update(db, score_id, data)
        return score.to_dict() if score else None

    def delete(self, db: Session, score_id: int) -> bool:
        return score_dao.delete(db, score_id)

    def get_by_student(self, db: Session, student_id: int) -> List[Dict]:
        scores = score_dao.get_by_student(db, student_id)
        return [s.to_dict() for s in scores]

    def get_by_class(self, db: Session, class_id: int, exam_order: int = None) -> Dict:
        scores = score_dao.get_by_class(db, class_id, exam_order)
        avg_score = score_dao.get_class_avg(db, class_id, exam_order)
        return {
            "scores": scores,
            "avg_score": round(float(avg_score), 2)
        }


score_service = ScoreService()
