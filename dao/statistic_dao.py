from sqlalchemy import text

class StatisticDAO:
    def age_greater_than(self, db, age):
        return [r._asdict() for r in db.execute(text("""SELECT s.student_id,s.student_name,s.gender,s.age,c.class_name FROM table_student s LEFT JOIN table_class c ON s.class_id=c.class_id WHERE s.age>:age AND s.student_is_deleted=0 ORDER BY s.age ASC"""), {"age": age}).fetchall()]
    def class_student_stats(self, db):
        r1 = db.execute(text("""SELECT c.class_name,COUNT(s.student_id) student_count FROM table_class c LEFT JOIN table_student s ON c.class_id=s.class_id AND s.student_is_deleted=0 WHERE c.class_is_deleted=0 GROUP BY c.class_id""")).fetchall()
        r2 = db.execute(text("""SELECT c.class_name,s.gender,COUNT(*) count FROM table_class c JOIN table_student s ON c.class_id=s.class_id WHERE c.class_is_deleted=0 AND s.student_is_deleted=0 GROUP BY c.class_name,s.gender""")).fetchall()
        return {"class_counts": [r._asdict() for r in r1], "gender_stats": [r._asdict() for r in r2]}
    def score_above(self, db, exam_order, score):
        return [r._asdict() for r in db.execute(text("""SELECT s.student_id,s.student_name,c.class_name,sc.score FROM table_score sc JOIN table_student s ON sc.student_id=s.student_id JOIN table_class c ON sc.class_id=c.class_id WHERE sc.exam_order=:eo AND sc.score>=:sc AND sc.score_is_deleted=0 ORDER BY sc.score DESC"""), {"eo": exam_order, "sc": score}).fetchall()]
    def failing_students(self, db, count):
        return [r._asdict() for r in db.execute(text("""SELECT s.student_id,s.student_name,c.class_name,COUNT(*) fail_count FROM table_score sc JOIN table_student s ON sc.student_id=s.student_id JOIN table_class c ON sc.class_id=c.class_id WHERE sc.score<60 AND sc.score_is_deleted=0 GROUP BY s.student_id HAVING fail_count>:cnt ORDER BY fail_count DESC"""), {"cnt": count}).fetchall()]
    def class_avg_rank(self, db, exam_order):
        return [r._asdict() for r in db.execute(text("""SELECT c.class_id,c.class_name,AVG(sc.score) avg_score FROM table_score sc JOIN table_class c ON sc.class_id=c.class_id WHERE sc.exam_order=:eo AND sc.score_is_deleted=0 GROUP BY c.class_id ORDER BY avg_score DESC"""), {"eo": exam_order}).fetchall()]
    def salary_top(self, db, top_n=5):
        return [r._asdict() for r in db.execute(text("""SELECT e.student_name,c.class_name,e.company,e.salary FROM table_employment e LEFT JOIN table_class c ON e.class_id=c.class_id WHERE e.employment_is_deleted=0 ORDER BY e.salary DESC LIMIT :n"""), {"n": top_n}).fetchall()]
    def employment_duration(self, db):
        return [r._asdict() for r in db.execute(text("""SELECT e.student_name,c.class_name,e.open_time,e.offer_time,DATEDIFF(e.offer_time,e.open_time) duration_days FROM table_employment e LEFT JOIN table_class c ON e.class_id=c.class_id WHERE e.employment_is_deleted=0 AND e.open_time IS NOT NULL AND e.offer_time IS NOT NULL ORDER BY duration_days ASC""")).fetchall()]
    def class_avg_duration(self, db):
        return [r._asdict() for r in db.execute(text("""SELECT c.class_name,AVG(DATEDIFF(e.offer_time,e.open_time)) avg_duration FROM table_employment e JOIN table_class c ON e.class_id=c.class_id WHERE e.employment_is_deleted=0 AND e.open_time IS NOT NULL AND e.offer_time IS NOT NULL GROUP BY c.class_id ORDER BY avg_duration ASC""")).fetchall()]

statistic_dao = StatisticDAO()