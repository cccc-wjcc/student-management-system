"""
快速初始化数据库（创建表 + 种子数据）
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from database import engine, SessionLocal
from models.table import Base
from utils.password import hash_password


def init():
    # 1. 创建表
    Base.metadata.drop_all(bind=engine)  # 清空旧表
    Base.metadata.create_all(bind=engine)
    print("✅ 表创建完成")

    db = SessionLocal()

    # 2. 插入角色数据
    roles = [
        "管理员", "学生", "授课教师", "顾问", "班主任"
    ]
    from models.table import Role
    for i, name in enumerate(roles, 1):
        db.add(Role(role_id=i, job=name, role_is_deleted=0))
    db.commit()
    print("✅ 角色数据插入完成")

    # 3. 创建 admin 用户
    from models.table import User
    admin = User(
        username="admin",
        password=hash_password("123456"),
        role_id=1,
        user_is_deleted=0
    )
    db.add(admin)
    db.commit()
    print("✅ 管理员账号创建完成 (admin / 123456)")

    # 4. 测试数据
    from models.table import Teacher, Class, Student, Score, Employment
    import datetime

    # 教师
    t1 = Teacher(teacher_name="张老师", gender="男", phone="13800138001", classes="1班", role_id=3, teacher_is_deleted=0)
    t2 = Teacher(teacher_name="李老师", gender="女", phone="13800138002", classes="2班", role_id=3, teacher_is_deleted=0)
    t3 = Teacher(teacher_name="王老师", gender="男", phone="13800138003", classes="1班,2班", role_id=5, teacher_is_deleted=0)
    db.add_all([t1, t2, t3])
    db.commit()

    # 班级
    c1 = Class(class_name="1班", start_time=datetime.date(2024, 9, 1), teacher_id=1, head_teacher_id=3, class_is_deleted=0)
    c2 = Class(class_name="2班", start_time=datetime.date(2024, 9, 1), teacher_id=2, head_teacher_id=3, class_is_deleted=0)
    db.add_all([c1, c2])
    db.commit()

    # 学生
    students = [
        Student(student_name="张三", gender="男", age=20, class_id=1, native_place="北京", major="计算机", education="本科", role_id=2, student_is_deleted=0),
        Student(student_name="李四", gender="女", age=19, class_id=1, native_place="上海", major="计算机", education="本科", role_id=2, student_is_deleted=0),
        Student(student_name="王五", gender="男", age=21, class_id=2, native_place="广州", major="软件工程", education="本科", role_id=2, student_is_deleted=0),
        Student(student_name="赵六", gender="女", age=20, class_id=2, native_place="深圳", major="软件工程", education="本科", role_id=2, student_is_deleted=0),
        Student(student_name="test_student", gender="男", age=20, class_id=1, role_id=2, student_is_deleted=0),
    ]
    db.add_all(students)
    db.commit()

    # 成绩
    scores = [
        Score(class_id=1, student_id=1, exam_order=1, score=85),
        Score(class_id=1, student_id=1, exam_order=2, score=90),
        Score(class_id=1, student_id=2, exam_order=1, score=78),
        Score(class_id=1, student_id=2, exam_order=2, score=82),
        Score(class_id=2, student_id=3, exam_order=1, score=92),
        Score(class_id=2, student_id=3, exam_order=2, score=88),
        Score(class_id=2, student_id=4, exam_order=1, score=65),
        Score(class_id=2, student_id=4, exam_order=2, score=70),
    ]
    db.add_all(scores)
    db.commit()

    # 就业
    emp = Employment(student_id=1, student_name="张三", class_id=1, class_name="1班",
                     open_time=datetime.date(2025, 3, 1), offer_time=datetime.date(2025, 5, 15),
                     company="字节跳动", salary=18000, employment_is_deleted=0)
    db.add(emp)
    db.commit()

    db.close()
    print("✅ 测试数据插入完成")
    print(f"\n🚀 服务启动: http://127.0.0.1:8886/frontend/")
    print(f"📚 API文档: http://127.0.0.1:8886/docs")
    print(f"👤 测试账号: admin / 123456 , student1 / 123")


if __name__ == "__main__":
    init()
