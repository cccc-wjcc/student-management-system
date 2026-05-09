from sqlalchemy import func
from models.table import Score, Student, Class
from dao.base import BaseDAO
from schemas.score import ScoreCreate, ScoreUpdate

class ScoreDAO(BaseDAO[Score, ScoreCreate, ScoreUpdate]):
    def __init__(self):
        super().__init__(model=Score, deleted_field="score_is_deleted")

    def get_by_student(self, db, student_id):
        return db.query(Score).filter(Score.student_id == student_id, Score.score_is_deleted == 0).order_by(Score.exam_order).all()

    def get_by_class(self, db, class_id, exam_order=None):
        q = db.query(Score, Student.student_name, Class.class_name).join(Student, Score.student_id == Student.student_id).join(Class, Score.class_id == Class.class_id).filter(Score.class_id == class_id, Score.score_is_deleted == 0)
        if exam_order: q = q.filter(Score.exam_order == exam_order)
        return [{"score_id": s[0].score_id, "student_id": s[0].student_id, "student_name": s[1], "class_id": s[0].class_id, "class_name": s[2], "exam_order": s[0].exam_order, "score": s[0].score} for s in q.all()]

    def get_class_avg(self, db, class_id, exam_order=None):
        q = db.query(func.avg(Score.score)).filter(Score.class_id == class_id, Score.score_is_deleted == 0)
        if exam_order: q = q.filter(Score.exam_order == exam_order)
        return q.scalar() or 0

score_dao = ScoreDAO()