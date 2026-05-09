/**
 * API 请求封装 —— 统一处理认证、错误、请求路径
 * 适配重构后的 RESTful API
 */

const API_BASE = '';  // 同域访问无需前缀

// API 路径映射（自动适配新旧版本）
const API = {
    // 认证
    login: '/auth/login',
    aiStatus: '/ai/status',

    // 学生
    students: '/students',
    studentSearch: '/students/search',
    studentById: (id) => `/students/${id}`,

    // 教师
    teachers: '/teachers',
    teacherSearch: '/teachers/search',
    teacherById: (id) => `/teachers/${id}`,

    // 班级
    classes: '/classes',
    classById: (id) => `/classes/${id}`,

    // 成绩
    scores: '/scores',
    scoreById: (id) => `/scores/${id}`,
    scoresByStudent: (id) => `/scores/student/${id}`,
    scoresByClass: (id) => `/scores/class/${id}`,

    // 就业
    employments: '/employments',
    employmentById: (id) => `/employments/${id}`,
    employmentRedundant: '/employments/redundant',

    // 统计
    ageGreaterThan: '/statistics/age-greater-than',
    classStats: '/statistics/class-stats',
    scoreAbove: '/statistics/score-above',
    failingStudents: '/statistics/failing-students',
    classRank: '/statistics/class-rank',
    salaryTop: '/statistics/salary-top',
    employmentDuration: '/statistics/employment-duration',
    classAvgDuration: '/statistics/class-avg-duration',

    // 用户
    users: '/users',
    userById: (id) => `/users/${id}`,

    // AI
    aiChat: '/ai/chat',
    aiAnalyze: '/ai/analyze',
};

/**
 * 统一请求方法
 */
async function request(url, options = {}) {
    const token = localStorage.getItem('token');

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers,
        },
        ...options,
    };

    // GET 请求不传 body
    if (config.body && config.method && config.method.toUpperCase() === 'GET') {
        delete config.body;
    }

    const response = await fetch(url, config);

    // 处理 401 未授权
    if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/frontend/index.html';
        throw new Error('未登录或 Token 已过期');
    }

    const result = await response.json();

    if (!response.ok && result.code !== 0) {
        throw new Error(result.message || `HTTP ${response.status}`);
    }

    return result;
}

/**
 * API 方法封装
 */
const api = {
    // GET 请求
    get: (url) => request(url, { method: 'GET' }),

    // POST 请求
    post: (url, data) => request(url, {
        method: 'POST',
        body: JSON.stringify(data),
    }),

    // PUT 请求
    put: (url, data) => request(url, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),

    // DELETE 请求
    delete: (url) => request(url, { method: 'DELETE' }),

    // ===== 业务封装 =====

    // 登录
    login: (username, password) => api.post(API.login, { username, password }),

    // 学生管理
    getStudents: (params) => {
        const q = new URLSearchParams();
        if (params) Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
        return api.get(`${API.students}?${q}`);
    },
    getStudent: (id) => api.get(API.studentById(id)),
    createStudent: (data) => api.post(API.students, data),
    updateStudent: (id, data) => api.put(API.studentById(id), data),
    deleteStudent: (id) => api.delete(API.studentById(id)),
    searchStudents: (params) => api.post(API.studentSearch, params),

    // 教师管理
    getTeachers: (params) => {
        const q = new URLSearchParams();
        if (params) Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
        return api.get(`${API.teachers}?${q}`);
    },
    searchTeachers: (params) => api.post(API.teacherSearch, params),
    createTeacher: (data) => api.post(API.teachers, data),
    updateTeacher: (id, data) => api.put(API.teacherById(id), data),
    deleteTeacher: (id) => api.delete(API.teacherById(id)),

    // 班级管理
    getClasses: (params) => {
        const q = new URLSearchParams();
        if (params) Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
        return api.get(`${API.classes}?${q}`);
    },
    getClass: (id) => api.get(API.classById(id)),
    createClass: (data) => api.post(API.classes, data),
    updateClass: (id, data) => api.put(API.classById(id), data),
    deleteClass: (id) => api.delete(API.classById(id)),

    // 成绩管理
    createScore: (data) => api.post(API.scores, data),
    updateScore: (id, data) => api.put(API.scoreById(id), data),
    deleteScore: (id) => api.delete(API.scoreById(id)),
    getScoresByStudent: (id) => api.get(API.scoresByStudent(id)),
    getScoresByClass: (id, examOrder) => {
        let url = API.scoresByClass(id);
        if (examOrder) url += `?exam_order=${examOrder}`;
        return api.get(url);
    },

    // 就业管理
    getEmployments: (params) => {
        const q = new URLSearchParams();
        if (params) Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
        return api.get(`${API.employments}?${q}`);
    },
    createEmployment: (data) => api.post(API.employments, data),
    deleteEmployment: (id) => api.delete(API.employmentById(id)),
    getEmploymentRedundant: () => api.get(API.employmentRedundant),

    // 统计分析
    getAgeGreaterThan: (age) => api.get(`${API.ageGreaterThan}?age=${age}`),
    getClassStats: () => api.get(API.classStats),
    getScoreAbove: (examOrder, score) => api.get(`${API.scoreAbove}?exam_order=${examOrder}&score=${score}`),
    getFailingStudents: (count) => api.get(`${API.failingStudents}?count=${count}`),
    getClassRank: (examOrder) => api.get(`${API.classRank}?exam_order=${examOrder}`),
    getSalaryTop: (n) => api.get(`${API.salaryTop}?top_n=${n}`),
    getEmploymentDuration: () => api.get(API.employmentDuration),
    getClassAvgDuration: () => api.get(API.classAvgDuration),

    // 用户管理
    createUser: (data) => api.post(API.users, data),
    updateUser: (id, data) => api.put(API.userById(id), data),
    deleteUser: (id) => api.delete(API.userById(id)),

    // AI
    aiChat: (message) => api.post(API.aiChat, { message }),
    aiAnalyze: (type, targetId) => api.post(API.aiAnalyze, { analysis_type: type, target_id: targetId }),
    getAiStatus: () => api.get(API.aiStatus),
};
