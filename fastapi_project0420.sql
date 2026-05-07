-- 1. 角色表（无依赖，最先创建）
create table role (
    role_id int primary key auto_increment comment '角色ID',
    job varchar(30) not null comment '角色名称',
    role_is_deleted int default 0 comment '逻辑删除 0/1'
);

-- 2. 教师表（依赖角色表）
create table table_teacher (
    teacher_id int primary key auto_increment comment '教师编号',
    teacher_name varchar(32) not null comment '姓名',
    gender varchar(8) comment '性别',
    phone varchar(16) comment '电话',
    classes varchar(30) comment '带班列表',
    role_id int comment '等级权限',
    teacher_is_deleted int default 0 comment '逻辑删除 0/1',
    foreign key (role_id) references role(role_id)
);

-- 3. 班级表（依赖教师表）
create table table_class (
    class_id int primary key auto_increment comment '班级编号',
    class_name varchar(30),
    start_time date comment '开课时间',
    teacher_id int comment '授课老师',
    head_teacher_id int comment '班主任',
    class_is_deleted int default 0 comment '逻辑删除 0/1',
    foreign key (teacher_id) references table_teacher(teacher_id),
    foreign key (head_teacher_id) references table_teacher(teacher_id)
);

-- 4. 学生表（依赖班级、角色）
create table table_student (
    student_id int primary key auto_increment comment '学生编号',
    student_name varchar(32) not null comment '姓名',
    gender varchar(8) comment '性别',
    age int comment '年龄',
    class_id int not null comment '班级编号',
    native_place varchar(64) comment '籍贯',
    school varchar(64) comment '毕业院校',
    major varchar(64) comment '专业',
    education varchar(32) comment '学历',
    admission_time date comment '入学时间',
    graduation_time date comment '毕业时间',
    counselor_id int comment '顾问编号',
    student_is_deleted int default 0 comment '逻辑删除 0/1',
    role_id int default 1 comment '角色ID',
    foreign key (class_id) references table_class(class_id),
    foreign key (role_id) references role(role_id)
);

-- 5. 成绩表（依赖班级、学生）
create table table_score (
    score_id int primary key auto_increment,
    class_id int comment '班级编号',
    student_id int comment '学生编号',
    exam_order int not null comment '考核序次',
    score float comment '成绩',
    score_is_deleted int default 0 comment '逻辑删除 0/1',
    foreign key (class_id) references table_class(class_id),
    foreign key (student_id) references table_student(student_id)
);

-- 6. 就业表（依赖学生、班级）
create table table_employment (
    employment_id int primary key auto_increment,
    student_id int comment '学生编号',
    student_name varchar(32) not null comment '姓名',
    class_id int comment '班级编号',
    class_name varchar(30),
    open_time date comment '就业开放时间',
    offer_time date comment 'offer下发时间',
    company varchar(64) comment '就业公司',
    salary float not null comment '就业薪资',
    employment_is_deleted int default 0 comment '逻辑删除 0/1',
    foreign key (student_id) references table_student(student_id),
    foreign key (class_id) references table_class(class_id)
);

-- 7. 用户表（依赖角色）
create table table_user (
    user_id int primary key auto_increment comment '用户编号',
    username varchar(30) not null comment '用户名',
    password varchar(30) not null comment '密码',
    role_id int comment '角色ID',
    user_is_deleted int default 0 comment '逻辑删除 0/1',
    foreign key (role_id) references role(role_id)
);

-- 1. 插入角色数据 (role)
insert into role (role_id, job, role_is_deleted) values
(1, '学生', 0),
(2, '顾问', 0),
(3, '班主任', 0),
(4, '授课教师', 0),
(5, '管理员', 0);
-- 2. 插入教师数据 (table_teacher)
insert into table_teacher (teacher_id, teacher_name, gender, phone, classes, role_id, teacher_is_deleted) values
(101, '张老师', '男', '13200118001', 'Python', 4, 0),
(102, '李老师', '女', '15700128002', 'Java', 4, 0),
(103, '王老师', '男', '19200138003', 'Ai', 3, 0),
(104, '赵老师', '女', '13000148004', 'UI设计', 4, 0),
(105, '陈老师', '男', '13800158005', '大数据', 3, 0);
-- 3. 插入班级数据 (table_class)
insert into table_class (class_id, class_name,start_time, teacher_id, head_teacher_id, class_is_deleted) values
(1001,'0321', '2023-09-01', 101, 103, 0),
(1002,'0420','2023-09-05', 102, 105, 0),
(1003,'0521','2024-03-01', 101, 103, 0),
(1004,'0612','2024-03-10', 104, 101, 0),
(1005,'0821','2024-05-20', 102, 105, 0);
-- 4. 插入学生数据 (table_student)
insert into table_student (student_id, student_name, gender, age, class_id, native_place, school, major, education, admission_time, graduation_time, counselor_id, student_is_deleted, role_id) values
(2026001, '刘一', '男', 22, 1001, '北京', '北京大学', '计算机科学', '本科', '2023-09-01', '2027-07-01', 103, 0, 1),
(2026002, '陈二', '女', 21, 1001, '上海', '复旦大学', '软件工程', '本科', '2023-09-01', '2027-07-01', 103, 0, 1),
(2026003, '张三', '男', 23, 1002, '广州', '中山大学', '信息管理', '本科', '2023-09-05', '2027-07-05', 105, 0, 1),
(2026004, '李四', '女', 20, 1003, '深圳', '深圳大学', '电子商务', '本科', '2024-03-01', '2026-07-01', 103, 0, 1),
(2026005, '王五', '男', 24, 1004, '成都', '四川大学', '数学', '硕士', '2024-03-10', '2027-03-10', 101, 0, 1);
-- 5. 插入成绩数据 (table_score)
insert into table_score (score_id, class_id, student_id, exam_order, score, score_is_deleted) values
(1, 1001, 2026001, 1, 95.5, 0),
(2, 1001, 2026002, 1, 88.0, 0),
(3, 1002, 2026003, 1, 76.5, 0),
(4, 1003, 2026004, 1, 92.0, 0),
(5, 1004, 2026005, 1, 85.5, 0);

-- 6. 插入就业数据 (table_employment)
insert into table_employment (employment_id, student_id, student_name, class_id,class_name, open_time, offer_time, company, salary, employment_is_deleted) values
(1, 2026001, '刘一', 1001,'0321', '2026-06-01', '2026-08-15', '百度科技', 15000, 0),
(2, 2026002, '陈二', 1001,'0420', '2026-07-01', '2026-11-20', '腾讯科技', 16000, 0),
(3, 2026003, '张三', 1002,'0521', '2026-06-30', '2026-12-10', '网易游戏', 14000, 0),
(4, 2026004, '李四', 1003,'0612', '2026-04-01', '2026-07-12', '字节跳动', 13000, 0),
(5, 2026005, '王五', 1004,'0812', '2026-12-01', '2027-02-15', '阿里巴巴', 18000, 0);
-- 7. 插入用户数据 (table_user)
insert into table_user (user_id, username, password, role_id, user_is_deleted) values
(1, 'student_liu', 123456, 1, 0),
(2, 'hr_zhao', 123456, 2, 0),
(3, 'manager_wang',123456, 3, 0),
(4, 'teacher_zhang',123456, 4, 0),
(5, 'admin',123456,5, 0);

