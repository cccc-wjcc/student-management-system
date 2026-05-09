"""SQLAlchemy ORM 模型定义 - 7张表"""

from sqlalchemy import Column, Integer, String, Date, Float, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()


class Role(Base):
    """角色表"""
    __tablename__ = 'role'
    role_id = Column(Integer, primary_key=True, autoincrement=True)
    role_name = Column(String(255), comment='角色名称')
    job = Column(String(255), comment='角色描述（管理员/学生/授课教师/顾问/班主任）')
    role_is_deleted = Column(Integer, default=0)

    def to_dict(self):
        return {
            'role_id': self.role_id,
            'role_name': self.role_name,
            'job': self.job,
        }


class User(Base):
    """用户表"""
    __tablename__ = 'table_user'
    user_id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(255))
    password = Column(String(255))
    role_id = Column(Integer, ForeignKey('role.role_id'))
    user_is_deleted = Column(Integer, default=0)

    def to_dict(self):
        return {
            'user_id': self.user_id,
            'username': self.username,
            'role_id': self.role_id,
        }


class Teacher(Base):
    """教师表"""
    __tablename__ = 'table_teacher'
    teacher_id = Column(Integer, primary_key=True, autoincrement=True)
    teacher_name = Column(String(255))
    gender = Column(String(10))
    phone = Column(String(20))
    classes = Column(String(255), comment='所带班级')
    role_id = Column(Integer, ForeignKey('role.role_id'))
    teacher_is_deleted = Column(Integer, default=0)

    def to_dict(self):
        return {
            'teacher_id': self.teacher_id,
            'teacher_name': self.teacher_name,
            'gender': self.gender,
            'phone': self.phone,
            'classes': self.classes,
            'role_id': self.role_id,
        }


class Class(Base):
    """班级表"""
    __tablename__ = 'table_class'
    class_id = Column(Integer, primary_key=True, autoincrement=True)
    class_name = Column(String(255))
    start_time = Column(Date)
    teacher_id = Column(Integer, ForeignKey('table_teacher.teacher_id'), comment='授课教师ID')
    head_teacher_id = Column(Integer, ForeignKey('table_teacher.teacher_id'), comment='班主任ID')
    class_is_deleted = Column(Integer, default=0)

    def to_dict(self):
        return {
            'class_id': self.class_id,
            'class_name': self.class_name,
            'start_time': str(self.start_time) if self.start_time else None,
            'teacher_id': self.teacher_id,
            'head_teacher_id': self.head_teacher_id,
        }


class Student(Base):
    """学生表"""
    __tablename__ = 'table_student'
    student_id = Column(Integer, primary_key=True, autoincrement=True)
    student_name = Column(String(255))
    gender = Column(String(10))
    age = Column(Integer)
    class_id = Column(Integer, ForeignKey('table_class.class_id'))
    native_place = Column(String(255), comment='籍贯')
    school = Column(String(255))
    major = Column(String(255), comment='专业')
    education = Column(String(255), comment='学历')
    admission_time = Column(Date, comment='入学时间')
    graduation_time = Column(Date, comment='毕业时间')
    counselor_id = Column(Integer, ForeignKey('table_teacher.teacher_id'), comment='顾问ID')
    role_id = Column(Integer, ForeignKey('role.role_id'))
    student_is_deleted = Column(Integer, default=0)

    def to_dict(self):
        return {
            'student_id': self.student_id,
            'student_name': self.student_name,
            'gender': self.gender,
            'age': self.age,
            'class_id': self.class_id,
            'native_place': self.native_place,
            'school': self.school,
            'major': self.major,
            'education': self.education,
            'admission_time': str(self.admission_time) if self.admission_time else None,
            'graduation_time': str(self.graduation_time) if self.graduation_time else None,
            'counselor_id': self.counselor_id,
            'role_id': self.role_id,
        }


class Score(Base):
    """成绩表"""
    __tablename__ = 'table_score'
    score_id = Column(Integer, primary_key=True, autoincrement=True)
    class_id = Column(Integer, ForeignKey('table_class.class_id'))
    student_id = Column(Integer, ForeignKey('table_student.student_id'))
    exam_order = Column(Integer, comment='考试次序（第几次考试）')
    score = Column(Float, comment='成绩分数')
    score_is_deleted = Column(Integer, default=0)

    def to_dict(self):
        return {
            'score_id': self.score_id,
            'class_id': self.class_id,
            'student_id': self.student_id,
            'exam_order': self.exam_order,
            'score': self.score,
        }


class Employment(Base):
    """就业表"""
    __tablename__ = 'table_employment'
    employment_id = Column(Integer, primary_key=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey('table_student.student_id'))
    student_name = Column(String(255))
    class_id = Column(Integer, ForeignKey('table_class.class_id'))
    class_name = Column(String(255))
    open_time = Column(Date, comment='开始求职时间')
    offer_time = Column(Date, comment='获得Offer时间')
    company = Column(String(255), comment='入职公司')
    salary = Column(Float, comment='薪资')
    employment_is_deleted = Column(Integer, default=0)

    def to_dict(self):
        return {
            'employment_id': self.employment_id,
            'student_id': self.student_id,
            'student_name': self.student_name,
            'class_id': self.class_id,
            'class_name': self.class_name,
            'open_time': str(self.open_time) if self.open_time else None,
            'offer_time': str(self.offer_time) if self.offer_time else None,
            'company': self.company,
            'salary': self.salary,
        }
