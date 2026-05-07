// 班级管理页面逻辑
let classListData = [];
let teacherOptions = [];

// 渲染班级管理页面
function renderClassesPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="margin-bottom: 20px;">班级管理</h2>
        
        <div class="card">
            <div class="card-header">
                <span class="card-title">班级列表</span>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="showAddClassModal()">创建班级</button>
                    <button class="btn btn-success" onclick="loadClasses()">刷新</button>
                </div>
            </div>
            
            <div class="table-container" id="classTable">
                <div class="loading"></div>
            </div>
        </div>
    `;

    loadClasses();
}

// 加载班级列表
async function loadClasses() {
    const table = document.getElementById('classTable');
    showLoading(table);

    try {
        const res = await ClassAPI.getList();
        classListData = res.data || [];

        if (classListData.length === 0) {
            showEmpty(table, '暂无班级数据');
        } else {
            renderClassTable(classListData);
        }
    } catch (error) {
        showEmpty(table, '加载失败: ' + error.message);
    }
}

// 渲染班级表格
function renderClassTable(classes) {
    const table = document.getElementById('classTable');
    table.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>班级ID</th>
                    <th>班级名称</th>
                    <th>开课时间</th>
                    <th>授课老师</th>
                    <th>班主任</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${classes.map(c => `
                    <tr>
                        <td>${c.class_id || '-'}</td>
                        <td>${c.class_name || '-'}</td>
                        <td>${formatDate(c.start_time)}</td>
                        <td>${c.teacher_name || c.teacher_id || '-'}</td>
                        <td>${c.head_teacher_name || c.head_teacher_id || '-'}</td>
                        <td class="table-actions">
                            <button class="btn btn-warning" onclick="showEditClassModal(${c.class_id})">编辑</button>
                            <button class="btn btn-danger" onclick="deleteClass(${c.class_id})">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// 加载教师选项
async function loadTeacherOptions() {
    try {
        const res = await TeacherAPI.getList(1, 100);
        teacherOptions = res.data?.list || [];
    } catch (error) {
        teacherOptions = [];
    }
}

// 添加班级弹窗
async function showAddClassModal() {
    await loadTeacherOptions();

    const content = `
        <form id="addClassForm">
            <div class="form-row">
                <div class="form-group">
                    <label>班级名称 <span style="color:red">*</span></label>
                    <input type="text" name="class_name" placeholder="如: 2024级1班" required>
                </div>
                <div class="form-group">
                    <label>开课时间</label>
                    <input type="date" name="start_time">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>授课老师</label>
                    <select name="teacher_id" id="addTeacherSelect">
                        <option value="">请选择</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>班主任</label>
                    <select name="head_teacher_id" id="addHeadTeacherSelect">
                        <option value="">请选择</option>
                    </select>
                </div>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="addClass()">创建</button>
    `;

    showModal('创建班级', content, footer);

    // 填充教师选项
    setTimeout(() => {
        const teacherHtml = '<option value="">请选择</option>' + 
            teacherOptions.map(t => `<option value="${t.teacher_id}">${t.teacher_name}</option>`).join('');
        document.getElementById('addTeacherSelect').innerHTML = teacherHtml;
        document.getElementById('addHeadTeacherSelect').innerHTML = teacherHtml;
    }, 50);
}

// 添加班级
async function addClass() {
    const form = document.getElementById('addClassForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        if (value !== '') data[key] = value;
    });

    if (!data.class_name) {
        showToast('请输入班级名称', 'error');
        return;
    }

    try {
        await ClassAPI.add(data);
        showToast('创建成功！', 'success');
        closeModal();
        loadClasses();
    } catch (error) {
        showToast(error.message || '创建失败', 'error');
    }
}

// 编辑班级弹窗
async function showEditClassModal(classId) {
    await loadTeacherOptions();
    
    const cls = classListData.find(c => c.class_id === classId);
    if (!cls) {
        showToast('未找到该班级', 'error');
        return;
    }

    const content = `
        <form id="editClassForm">
            <input type="hidden" name="class_id" value="${cls.class_id}">
            <div class="form-row">
                <div class="form-group">
                    <label>班级名称 <span style="color:red">*</span></label>
                    <input type="text" name="class_name" value="${cls.class_name || ''}" required>
                </div>
                <div class="form-group">
                    <label>开课时间</label>
                    <input type="date" name="start_time" value="${cls.start_time || ''}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>授课老师</label>
                    <select name="teacher_id" id="editTeacherSelect">
                        <option value="">请选择</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>班主任</label>
                    <select name="head_teacher_id" id="editHeadTeacherSelect">
                        <option value="">请选择</option>
                    </select>
                </div>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="updateClass()">保存</button>
    `;

    showModal('编辑班级', content, footer);

    // 填充并选中教师
    setTimeout(() => {
        const teacherHtml = '<option value="">请选择</option>' + 
            teacherOptions.map(t => `<option value="${t.teacher_id}" ${t.teacher_id === cls.teacher_id ? 'selected' : ''}>${t.teacher_name}</option>`).join('');
        const headTeacherHtml = '<option value="">请选择</option>' + 
            teacherOptions.map(t => `<option value="${t.teacher_id}" ${t.teacher_id === cls.head_teacher_id ? 'selected' : ''}>${t.teacher_name}</option>`).join('');
        document.getElementById('editTeacherSelect').innerHTML = teacherHtml;
        document.getElementById('editHeadTeacherSelect').innerHTML = headTeacherHtml;
    }, 50);
}

// 更新班级
async function updateClass() {
    const form = document.getElementById('editClassForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        if (value !== '') data[key] = value;
    });

    if (!data.class_name) {
        showToast('请输入班级名称', 'error');
        return;
    }

    const classId = data.class_id;
    delete data.class_id;

    try {
        await ClassAPI.update(parseInt(classId), data);
        showToast('更新成功！', 'success');
        closeModal();
        loadClasses();
    } catch (error) {
        showToast(error.message || '更新失败', 'error');
    }
}

// 删除班级
async function deleteClass(classId) {
    if (!confirm(`确定要删除班级 ${classId} 吗？`)) {
        return;
    }

    try {
        await ClassAPI.delete(classId);
        showToast('删除成功！', 'success');
        loadClasses();
    } catch (error) {
        showToast(error.message || '删除失败', 'error');
    }
}

// 页面加载时自动渲染
renderClassesPage();
