// API 配置
const API_BASE = 'http://127.0.0.1:8886';

// 统一响应处理
function handleResponse(response) {
    return response.json().then(data => {
        if (data.code !== 200 && data.code !== undefined) {
            throw new Error(data.message || data.msg || '请求失败');
        }
        return data;
    });
}

// 通用请求函数
async function request(url, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${url}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        return handleResponse(response);
    } catch (error) {
        console.error('请求错误:', error);
        throw error;
    }
}

// ==================== 用户 API ====================
const UserAPI = {
    // 登录
    login: (name, password) => {
        return request(`/user/?name=${encodeURIComponent(name)}&password=${password}`);
    },
    // 添加用户
    addUser: (data) => request('/user/user1', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    // 删除用户
    deleteUser: (username) => request(`/user/user2?username=${encodeURIComponent(username)}`, {
        method: 'DELETE'
    }),
    // 修改用户
    updateUser: (data) => request('/user/update', {
        method: 'PUT',
        body: JSON.stringify(data)
    })
};

// ==================== 学生 API ====================
const StudentAPI = {
    // 获取学生列表
    getList: (page = 1, size = 10) => request(`/student/list?page=${page}&size=${size}`),
    // 获取单个学生
    getById: (studentId) => request(`/student/${studentId}`),
    // 添加学生
    add: (data) => request('/student/', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    // 更新学生
    update: (studentId, data) => request(`/student/update_student/${studentId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    // 删除学生
    delete: (studentId) => request(`/student/${studentId}`, {
        method: 'DELETE'
    }),
    // 多条件查询
    search: (condition) => request('/student/student/more_query', {
        method: 'POST',
        body: JSON.stringify(condition)
    })
};

// ==================== 教师 API ====================
const TeacherAPI = {
    // 获取教师列表
    getList: (page = 1, size = 10) => request(`/teacher/teacher1?page=${page}&size=${size}`),
    // 条件查询教师
    search: (fieldname, keyword, page = 1, size = 10) => request(`/teacher/teacher2?fieldname=${fieldname}&keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`, {
        method: 'POST'
    }),
    // 添加教师
    add: (data) => request('/teacher/teacher5', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    // 更新教师
    update: (data) => request('/teacher/teacher3', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    // 删除教师
    delete: (teacherId) => request(`/teacher/teacher4?teacher_id=${teacherId}`, {
        method: 'DELETE'
    })
};

// ==================== 班级 API ====================
const ClassAPI = {
    // 获取班级列表
    getList: () => request('/class/classes2'),
    // 获取单个班级
    getById: (classId) => request(`/class/classes3/${classId}`),
    // 添加班级
    add: (data) => request('/class/classes1', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    // 更新班级
    update: (classId, data) => request(`/class/classes4/${classId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    // 删除班级
    delete: (classId) => request(`/class/classes5/${classId}`, {
        method: 'DELETE'
    })
};

// ==================== 成绩 API ====================
const ScoreAPI = {
    // 录入成绩
    add: (data) => request('/score/', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    // 修改成绩
    update: (data) => request('/score/', {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    // 删除成绩
    delete: (examOrder, studentId) => request(`/score/?exam_order=${examOrder}&student_id=${studentId}`, {
        method: 'DELETE'
    }),
    // 按学生查询成绩
    getByStudent: (studentId, examOrder) => request(`/score/student/${studentId}?exam_order=${examOrder || ''}`),
    // 按班级查询成绩
    getByClass: (classId) => request(`/score/?class_id=${classId}`)
};

// ==================== 就业 API ====================
const EmploymentAPI = {
    // 添加就业信息
    add: (data) => request('/employment/employment1', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    // 查询就业信息
    search: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request(`/employment/employment2${query ? '?' + query : ''}`);
    },
    // 删除就业信息
    delete: (employmentId) => request(`/employment/employment3/${employmentId}`, {
        method: 'DELETE'
    })
};

// ==================== 统计 API ====================
const StatisticAPI = {
    // 年龄统计
    byAge: (age, page = 1, size = 10) => request(`/statistic/statistic1?age=${age}&page=${page}&size=${size}`),
    // 班级男女比例
    genderByClass: () => request('/statistic/statistic2'),
    // 分数段统计
    scoreRange: (minScore) => request(`/statistic/statistic3?min_score=${minScore}`),
    // 不及格统计
    failStudents: (failTimes) => request(`/statistic/statistic4?fail_times=${failTimes}`),
    // 班级平均分
    classAvgScore: () => request('/statistic/statistic5'),
    // 薪资前5
    topSalary: () => request('/statistic/statistic6'),
    // 就业时长
    employmentDuration: () => request('/statistic/statistic7'),
    // 班级平均就业时长
    classAvgDuration: () => request('/statistic/statistic8')
};
