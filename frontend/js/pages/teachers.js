// 教师管理页面逻辑
let currentTeacherPage = 1;
let currentTeacherSize = 10;

// 渲染教师管理页面
function renderTeachersPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="margin-bottom: 20px;">教师管理</h2>
        
        <div class="card">
            <div class="card-header">
                <span class="card-title">教师列表</span>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="showAddTeacherModal()">添加教师</button>
                    <button class="btn btn-success" onclick="loadTeachers(1)">刷新</button>
                </div>
            </div>
            
            <div class="search-bar">
                <select id="searchField">
                    <option value="teacher_name">按姓名</option>
                    <option value="phone">按电话</option>
                    <option value="classes">按带班</option>
                </select>
                <input type="text" id="searchKeyword" placeholder="输入关键词搜索..." onkeyup="handleTeacherSearch(event)">
                <button class="btn btn-primary" onclick="searchTeachers()">搜索</button>
            </div>
            
            <div class="table-container" id="teacherTable">
                <div class="loading"></div>
            </div>
            
            <div class="pagination" id="teacherPagination"></div>
        </div>
    `;

    loadTeachers(1);
}

// 加载教师列表
async function loadTeachers(page = 1) {
    currentTeacherPage = page;
    const table = document.getElementById('teacherTable');
    showLoading(table);

    try {
        const res = await TeacherAPI.getList(page, currentTeacherSize);
        const teachers = res.data?.list || [];
        const total = res.data?.total || 0;

        if (teachers.length === 0) {
            showEmpty(table, '暂无教师数据');
        } else {
            renderTeacherTable(teachers);
            renderTeacherPagination(total);
        }
    } catch (error) {
        showEmpty(table, '加载失败: ' + error.message);
    }
}

// 渲染教师表格
function renderTeacherTable(teachers) {
    const table = document.getElementById('teacherTable');
    table.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>工号</th>
                    <th>姓名</th>
                    <th>性别</th>
                    <th>电话</th>
                    <th>带班</th>
                    <th>角色等级</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${teachers.map(t => `
                    <tr>
                        <td>${t.teacher_id || '-'}</td>
                        <td>${t.teacher_name || '-'}</td>
                        <td>${t.gender || '-'}</td>
                        <td>${t.phone || '-'}</td>
                        <td>${t.classes || '-'}</td>
                        <td>${getRoleName(t.role_id)}</td>
                        <td class="table-actions">
                            <button class="btn btn-warning" onclick="showEditTeacherModal(${t.teacher_id})">编辑</button>
                            <button class="btn btn-danger" onclick="deleteTeacher(${t.teacher_id})">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function getRoleName(roleId) {
    const roles = { 1: '管理员', 3: '授课教师', 5: '班主任' };
    return roles[roleId] || roleId || '-';
}

// 渲染分页
function renderTeacherPagination(total) {
    const pagination = document.getElementById('teacherPagination');
    pagination.innerHTML = buildPagination(total, currentTeacherPage, currentTeacherSize, 'goToTeacherPage');
}

function goToTeacherPage(page) {
    loadTeachers(page);
}

// 搜索教师
async function searchTeachers() {
    const field = document.getElementById('searchField').value;
    const keyword = document.getElementById('searchKeyword').value.trim();

    const table = document.getElementById('teacherTable');

    if (!keyword) {
        loadTeachers(1);
        return;
    }

    showLoading(table);

    try {
        const res = await TeacherAPI.search(field, keyword, 1, currentTeacherSize);
        const teachers = res.data?.list || [];

        if (teachers.length === 0) {
            showEmpty(table, '未找到匹配的教师');
        } else {
            renderTeacherTable(teachers);
            document.getElementById('teacherPagination').innerHTML = '';
        }
    } catch (error) {
        showEmpty(table, '搜索失败: ' + error.message);
    }
}

function handleTeacherSearch(event) {
    if (event.key === 'Enter') {
        searchTeachers();
    }
}

// 添加教师弹窗
function showAddTeacherModal() {
    const content = `
        <form id="addTeacherForm">
            <div class="form-row">
                <div class="form-group">
                    <label>姓名 <span style="color:red">*</span></label>
                    <input type="text" name="teacher_name" required>
                </div>
                <div class="form-group">
                    <label>性别</label>
                    <select name="gender">
                        <option value="">请选择</option>
                        <option value="男">男</option>
                        <option value="女">女</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>电话</label>
                    <input type="text" name="phone">
                </div>
                <div class="form-group">
                    <label>角色等级</label>
                    <select name="role_id">
                        <option value="">请选择</option>
                        <option value="3">授课教师</option>
                        <option value="5">班主任</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>带班</label>
                <input type="text" name="classes" placeholder="如: 1班,2班">
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="addTeacher()">添加</button>
    `;

    showModal('添加教师', content, footer);
}

// 添加教师
async function addTeacher() {
    const form = document.getElementById('addTeacherForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        if (value !== '') data[key] = value;
    });

    if (!data.teacher_name) {
        showToast('请输入教师姓名', 'error');
        return;
    }

    try {
        await TeacherAPI.add(data);
        showToast('添加成功！', 'success');
        closeModal();
        loadTeachers(1);
    } catch (error) {
        showToast(error.message || '添加失败', 'error');
    }
}

// 编辑教师弹窗
let teacherListCache = [];

async function showEditTeacherModal(teacherId) {
    // 先获取最新列表
    try {
        const res = await TeacherAPI.getList(1, 100);
        teacherListCache = res.data?.list || [];
    } catch (e) {}

    const teacher = teacherListCache.find(t => t.teacher_id === teacherId);
    if (!teacher) {
        showToast('未找到该教师', 'error');
        return;
    }

    const content = `
        <form id="editTeacherForm">
            <input type="hidden" name="teacher_id" value="${teacher.teacher_id}">
            <div class="form-row">
                <div class="form-group">
                    <label>姓名 <span style="color:red">*</span></label>
                    <input type="text" name="teacher_name" value="${teacher.teacher_name || ''}" required>
                </div>
                <div class="form-group">
                    <label>性别</label>
                    <select name="gender">
                        <option value="男" ${teacher.gender === '男' ? 'selected' : ''}>男</option>
                        <option value="女" ${teacher.gender === '女' ? 'selected' : ''}>女</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>电话</label>
                    <input type="text" name="phone" value="${teacher.phone || ''}">
                </div>
                <div class="form-group">
                    <label>角色等级</label>
                    <select name="role_id">
                        <option value="3" ${teacher.role_id == 3 ? 'selected' : ''}>授课教师</option>
                        <option value="5" ${teacher.role_id == 5 ? 'selected' : ''}>班主任</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>带班</label>
                <input type="text" name="classes" value="${teacher.classes || ''}" placeholder="如: 1班,2班">
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="updateTeacher()">保存</button>
    `;

    showModal('编辑教师', content, footer);
}

// 更新教师
async function updateTeacher() {
    const form = document.getElementById('editTeacherForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        if (value !== '') data[key] = value;
    });

    if (!data.teacher_name) {
        showToast('请输入教师姓名', 'error');
        return;
    }

    try {
        await TeacherAPI.update(data);
        showToast('更新成功！', 'success');
        closeModal();
        loadTeachers(currentTeacherPage);
    } catch (error) {
        showToast(error.message || '更新失败', 'error');
    }
}

// 删除教师
async function deleteTeacher(teacherId) {
    if (!confirm(`确定要删除工号为 ${teacherId} 的教师吗？`)) {
        return;
    }

    try {
        await TeacherAPI.delete(teacherId);
        showToast('删除成功！', 'success');
        loadTeachers(currentTeacherPage);
    } catch (error) {
        showToast(error.message || '删除失败', 'error');
    }
}

// 页面加载时自动渲染
renderTeachersPage();
