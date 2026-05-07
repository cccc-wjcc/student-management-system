// 认证状态管理
const Auth = {
    // 角色映射
    ROLES: {
        1: '管理员',
        2: '学生',
        3: '授课教师',
        4: '顾问',
        5: '班主任'
    },
    
    // 用户菜单权限配置
    MENU_PERMISSIONS: {
        1: ['dashboard', 'students', 'teachers', 'classes', 'scores', 'employment', 'statistics', 'users'],
        2: ['dashboard', 'students', 'scores', 'employment'],
        3: ['dashboard', 'students', 'scores'],
        4: ['dashboard', 'students', 'employment'],
        5: ['dashboard', 'students', 'classes', 'scores', 'employment']
    },
    
    // 存储登录信息
    setUser: function(user) {
        localStorage.setItem('user', JSON.stringify(user));
    },
    
    // 获取登录信息
    getUser: function() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    
    // 获取用户名
    getUsername: function() {
        const user = this.getUser();
        return user ? user.username : '';
    },
    
    // 获取角色
    getRole: function() {
        const user = this.getUser();
        return user ? user.role_id : null;
    },
    
    // 获取角色名称
    getRoleName: function() {
        const roleId = this.getRole();
        return roleId ? (this.ROLES[roleId] || '未知') : '';
    },
    
    // 检查是否已登录
    isLoggedIn: function() {
        return this.getUser() !== null;
    },
    
    // 检查菜单权限
    hasPermission: function(menuId) {
        const roleId = this.getRole();
        if (!roleId) return false;
        const permissions = this.MENU_PERMISSIONS[roleId];
        return permissions ? permissions.includes(menuId) : false;
    },
    
    // 获取当前用户可访问的菜单
    getAccessibleMenus: function() {
        const allMenus = [
            { id: 'dashboard', name: '首页', icon: '🏠' },
            { id: 'students', name: '学生管理', icon: '👨‍🎓' },
            { id: 'teachers', name: '教师管理', icon: '👨‍🏫' },
            { id: 'classes', name: '班级管理', icon: '🏫' },
            { id: 'scores', name: '成绩管理', icon: '📝' },
            { id: 'employment', name: '就业管理', icon: '💼' },
            { id: 'statistics', name: '统计分析', icon: '📊' },
            { id: 'users', name: '用户管理', icon: '⚙️' }
        ];
        
        return allMenus.filter(menu => this.hasPermission(menu.id));
    },
    
    // 登出
    logout: function() {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    },
    
    // 登录验证拦截
    requireAuth: function() {
        if (!this.isLoggedIn()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    }
};

// 页面加载时验证登录状态
document.addEventListener('DOMContentLoaded', function() {
    // 如果在非登录页面且未登录，跳转登录页
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'index.html' && currentPage !== '') {
        if (!Auth.requireAuth()) {
            return;
        }
    }
});
