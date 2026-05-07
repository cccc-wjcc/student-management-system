// 用户管理页面逻辑 (管理员专属)

// 渲染用户管理页面
function renderUsersPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="margin-bottom: 20px;">用户管理</h2>
        <p style="color: var(--text-secondary); margin-bottom: 20px;">管理系统的用户账户</p>
        
        <div class="card">
            <div class="card-header">
                <span class="card-title">用户列表</span>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="showAddUserModal()">添加用户</button>
                    <button class="btn btn-success" onclick="loadUsers()">刷新</button>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" id="searchUsername" placeholder="搜索用户名..." onkeyup="handleUserSearch(event)">
                <button class="btn btn-primary" onclick="searchUsers()">搜索</button>
            </div>
            
            <div class="table-container" id="userTable">
                <div class="loading"></div>
            </div>
        </div>
    `;

    loadUsers();
}

// 模拟用户数据 (实际应从API获取)
let userListData = [];

// 加载用户列表 (使用本地存储模拟)
function loadUsers() {
    const table = document.getElementById('userTable');
    showLoading(table);
    
    // 从localStorage获取用户列表
    const storedUsers = localStorage.getItem('system_users');
    userListData = storedUsers ? JSON.parse(storedUsers) : getDefaultUsers();
    
    if (userListData.length === 0) {
        showEmpty(table, '暂无用户数据');
    } else {
        renderUserTable(userListData);
    }
}

// 默认用户数据
function getDefaultUsers() {
    return [
        { user_id: 1, username: 'admin', password: '123456', role_id: 1, role_name: '管理员' },
        { user_id: 2, username: 'teacher1', password: '123', role_id: 3, role_name: '授课教师' },
        { user_id: 3, username: 'teacher2', password: '123', role_id: 5, role_name: '班主任' },
        { user_id: 4, username: 'counselor', password: '123', role_id: 4, role_name: '顾问' },
        { user_id: 5, username: 'student1', password: '123', role_id: 2, role_name: '学生' }
    ];
}

// 保存用户数据
function saveUsers() {
    localStorage.setItem('system_users', JSON.stringify(userListData));
}

// 渲染用户表格
function renderUserTable(users) {
    const table = document.getElementById('userTable');
    table.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>用户ID</th>
                    <th>用户名</th>
                    <th>密码</th>
                    <th>角色</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(u => `
                    <tr>
                        <td>${u.user_id}</td>
                        <td>${u.username}</td>
                        <td>${'•'.repeat(u.password?.length || 4)}</td>
                        <td><span class="role-tag">${u.role_name || getRoleNameById(u.role_id)}</span></td>
                        <td class="table-actions">
                            <button class="btn btn-warning" onclick="showEditUserModal(${u.user_id})">编辑</button>
                            <button class="btn btn-danger" onclick="deleteUser(${u.user_id})">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function getRoleNameById(roleId) {
    const roles = { 1: '管理员', 2: '学生', 3: '授课教师', 4: '顾问', 5: '班主任' };
    return roles[roleId] || '未知';
}

// 搜索用户
function searchUsers() {
    const keyword = document.getElementById('searchUsername').value.trim().toLowerCase();
    
    if (!keyword) {
        renderUserTable(userListData);
        return;
    }
    
    const filtered = userListData.filter(u => 
        u.username.toLowerCase().includes(keyword)
    );
    
    if (filtered.length === 0) {
        showEmpty(document.getElementById('userTable'), '未找到匹配的用户');
    } else {
        renderUserTable(filtered);
    }
}

function handleUserSearch(event) {
    if (event.key === 'Enter') {
        searchUsers();
    }
}

// 添加用户弹窗
function showAddUserModal() {
    const content = `
        <form id="addUserForm">
            <div class="form-row">
                <div class="form-group">
                    <label>用户名 <span style="color:red">*</span></label>
                    <input type="text" name="username" placeholder="输入用户名" required>
                </div>
                <div class="form-group">
                    <label>密码 <span style="color:red">*</span></label>
                    <input type="password" name="password" placeholder="输入密码" required>
                </div>
            </div>
            <div class="form-group">
                <label>角色 <span style="color:red">*</span></label>
                <select name="role_id" required>
                    <option value="">请选择角色</option>
                    <option value="1">管理员</option>
                    <option value="2">学生</option>
                    <option value="3">授课教师</option>
                    <option value="4">顾问</option>
                    <option value="5">班主任</option>
                </select>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="addUser()">添加</button>
    `;

    showModal('添加用户', content, footer);
}

// 添加用户
function addUser() {
    const form = document.getElementById('addUserForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });

    if (!data.username || !data.password || !data.role_id) {
        showToast('请填写所有必填项', 'error');
        return;
    }

    // 检查用户名是否已存在
    if (userListData.some(u => u.username === data.username)) {
        showToast('用户名已存在', 'error');
        return;
    }

    const newUser = {
        user_id: Math.max(...userListData.map(u => u.user_id), 0) + 1,
        username: data.username,
        password: data.password,
        role_id: parseInt(data.role_id),
        role_name: getRoleNameById(parseInt(data.role_id))
    };

    userListData.push(newUser);
    saveUsers();
    
    showToast('添加成功！', 'success');
    closeModal();
    loadUsers();
}

// 编辑用户弹窗
function showEditUserModal(userId) {
    const user = userListData.find(u => u.user_id === userId);
    if (!user) {
        showToast('未找到该用户', 'error');
        return;
    }

    const content = `
        <form id="editUserForm">
            <input type="hidden" name="user_id" value="${user.user_id}">
            <div class="form-group">
                <label>用户名</label>
                <input type="text" value="${user.username}" disabled style="background: #f5f5f5;">
            </div>
            <div class="form-group">
                <label>新密码 <span style="color: #999;">(留空则不修改)</span></label>
                <input type="password" name="password" placeholder="输入新密码">
            </div>
            <div class="form-group">
                <label>角色</label>
                <select name="role_id" required>
                    <option value="1" ${user.role_id == 1 ? 'selected' : ''}>管理员</option>
                    <option value="2" ${user.role_id == 2 ? 'selected' : ''}>学生</option>
                    <option value="3" ${user.role_id == 3 ? 'selected' : ''}>授课教师</option>
                    <option value="4" ${user.role_id == 4 ? 'selected' : ''}>顾问</option>
                    <option value="5" ${user.role_id == 5 ? 'selected' : ''}>班主任</option>
                </select>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="updateUser()">保存</button>
    `;

    showModal('编辑用户', content, footer);
}

// 更新用户
function updateUser() {
    const form = document.getElementById('editUserForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });

    const userId = parseInt(data.user_id);
    const user = userListData.find(u => u.user_id === userId);
    
    if (!user) {
        showToast('未找到该用户', 'error');
        return;
    }

    if (data.password) {
        user.password = data.password;
    }
    user.role_id = parseInt(data.role_id);
    user.role_name = getRoleNameById(user.role_id);

    saveUsers();
    
    showToast('更新成功！', 'success');
    closeModal();
    loadUsers();
}

// 删除用户
function deleteUser(userId) {
    if (!confirm('确定要删除该用户吗？')) {
        return;
    }

    userListData = userListData.filter(u => u.user_id !== userId);
    saveUsers();
    
    showToast('删除成功！', 'success');
    loadUsers();
}

// 页面加载时自动渲染
renderUsersPage();
