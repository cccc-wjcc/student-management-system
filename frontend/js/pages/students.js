// 学生管理页面逻辑
let currentStudentPage = 1;
let currentStudentSize = 10;
let studentListData = [];
let classOptions = []; // 班级选项

// 渲染学生管理页面
function renderStudentsPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="margin-bottom: 20px;">学生管理</h2>
        
        <div class="card">
            <div class="card-header">
                <span class="card-title">学生列表</span>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="showAddStudentModal()">添加学生</button>
                    <button class="btn btn-success" onclick="loadStudents(1)">刷新</button>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" id="searchKeyword" placeholder="搜索学生姓名/籍贯/学校..." onkeyup="handleStudentSearch(event)">
                <select id="searchClass">
                    <option value="">全部班级</option>
                </select>
                <select id="searchGender">
                    <option value="">全部性别</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                </select>
                <button class="btn btn-primary" onclick="searchStudents()">搜索</button>
            </div>
            
            <div class="table-container" id="studentTable">
                <div class="loading"></div>
            </div>
            
            <div class="pagination" id="studentPagination"></div>
        </div>
    `;

    // 加载班级选项
    loadClassOptions();
    // 加载学生列表
    loadStudents(1);
}

// 加载班级选项
async function loadClassOptions() {
    try {
        const res = await ClassAPI.getList();
        classOptions = res.data || [];
        
        const select = document.getElementById('searchClass');
        if (select && classOptions.length > 0) {
            select.innerHTML = '<option value="">全部班级</option>' + 
                classOptions.map(c => `<option value="${c.class_id}">${c.class_name}</option>`).join('');
        }
    } catch (error) {
        console.log('加载班级选项失败');
    }
}

// 加载学生列表
async function loadStudents(page = 1) {
    currentStudentPage = page;
    const table = document.getElementById('studentTable');
    showLoading(table);

    try {
        const res = await StudentAPI.getList(page, currentStudentSize);
        studentListData = res.data?.list || [];
        const total = res.data?.total || 0;

        if (studentListData.length === 0) {
            showEmpty(table, '暂无学生数据');
        } else {
            renderStudentTable(studentListData);
            renderStudentPagination(total);
        }
    } catch (error) {
        showEmpty(table, '加载失败: ' + error.message);
    }
}

// 渲染学生表格
function renderStudentTable(students) {
    const table = document.getElementById('studentTable');
    table.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>学号</th>
                    <th>姓名</th>
                    <th>性别</th>
                    <th>年龄</th>
                    <th>班级</th>
                    <th>籍贯</th>
                    <th>毕业院校</th>
                    <th>专业</th>
                    <th>学历</th>
                    <th>入学时间</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${students.map(s => `
                    <tr>
                        <td>${s.student_id || '-'}</td>
                        <td>${s.student_name || '-'}</td>
                        <td>${s.gender || '-'}</td>
                        <td>${s.age || '-'}</td>
                        <td>${s.class_name || s.class_id || '-'}</td>
                        <td>${s.native_place || '-'}</td>
                        <td>${s.school || '-'}</td>
                        <td>${s.major || '-'}</td>
                        <td>${s.education || '-'}</td>
                        <td>${formatDate(s.admission_time)}</td>
                        <td class="table-actions">
                            <button class="btn btn-warning" onclick="showEditStudentModal(${s.student_id})">编辑</button>
                            <button class="btn btn-danger" onclick="deleteStudent(${s.student_id})">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// 渲染分页
function renderStudentPagination(total) {
    const pagination = document.getElementById('studentPagination');
    pagination.innerHTML = buildPagination(total, currentStudentPage, currentStudentSize, 'goToStudentPage');
}

// 翻页
function goToStudentPage(page) {
    loadStudents(page);
}

// 搜索学生
async function searchStudents() {
    const keyword = document.getElementById('searchKeyword').value.trim();
    const classId = document.getElementById('searchClass').value;
    const gender = document.getElementById('searchGender').value;

    const condition = {};
    if (keyword) condition.keyword = keyword;
    if (classId) condition.class_id = parseInt(classId);
    if (gender) condition.gender = gender;

    const table = document.getElementById('studentTable');
    
    if (Object.keys(condition).length === 0) {
        loadStudents(1);
        return;
    }

    showLoading(table);

    try {
        const res = await StudentAPI.search(condition);
        studentListData = res.data || [];
        
        if (studentListData.length === 0) {
            showEmpty(table, '未找到匹配的学生');
        } else {
            renderStudentTable(studentListData);
            document.getElementById('studentPagination').innerHTML = '';
        }
    } catch (error) {
        showEmpty(table, '搜索失败: ' + error.message);
    }
}

// 回车搜索
function handleStudentSearch(event) {
    if (event.key === 'Enter') {
        searchStudents();
    }
}

// 添加学生弹窗
function showAddStudentModal() {
    const content = `
        <form id="addStudentForm">
            <div class="form-row">
                <div class="form-group">
                    <label>姓名 <span style="color:red">*</span></label>
                    <input type="text" name="student_name" required>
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
                    <label>年龄</label>
                    <input type="number" name="age">
                </div>
                <div class="form-group">
                    <label>班级</label>
                    <select name="class_id" id="addClassSelect">
                        <option value="">请选择班级</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>籍贯</label>
                    <input type="text" name="native_place">
                </div>
                <div class="form-group">
                    <label>毕业院校</label>
                    <input type="text" name="school">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>专业</label>
                    <input type="text" name="major">
                </div>
                <div class="form-group">
                    <label>学历</label>
                    <select name="education">
                        <option value="">请选择</option>
                        <option value="中专">中专</option>
                        <option value="大专">大专</option>
                        <option value="本科">本科</option>
                        <option value="硕士">硕士</option>
                        <option value="博士">博士</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>入学时间</label>
                    <input type="date" name="admission_time">
                </div>
                <div class="form-group">
                    <label>毕业时间</label>
                    <input type="date" name="graduation_time">
                </div>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="addStudent()">添加</button>
    `;

    showModal('添加学生', content, footer);

    // 填充班级选项
    setTimeout(() => {
        const select = document.getElementById('addClassSelect');
        if (select && classOptions.length > 0) {
            select.innerHTML = '<option value="">请选择班级</option>' + 
                classOptions.map(c => `<option value="${c.class_id}">${c.class_name}</option>`).join('');
        }
    }, 50);
}

// 添加学生
async function addStudent() {
    const form = document.getElementById('addStudentForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        if (value !== '') data[key] = value;
    });

    if (!data.student_name) {
        showToast('请输入学生姓名', 'error');
        return;
    }

    try {
        await StudentAPI.add(data);
        showToast('添加成功！', 'success');
        closeModal();
        loadStudents(1);
    } catch (error) {
        showToast(error.message || '添加失败', 'error');
    }
}

// 编辑学生弹窗
async function showEditStudentModal(studentId) {
    const student = studentListData.find(s => s.student_id === studentId);
    if (!student) {
        showToast('未找到该学生', 'error');
        return;
    }

    const content = `
        <form id="editStudentForm">
            <input type="hidden" name="student_id" value="${student.student_id}">
            <div class="form-row">
                <div class="form-group">
                    <label>姓名 <span style="color:red">*</span></label>
                    <input type="text" name="student_name" value="${student.student_name || ''}" required>
                </div>
                <div class="form-group">
                    <label>性别</label>
                    <select name="gender">
                        <option value="">请选择</option>
                        <option value="男" ${student.gender === '男' ? 'selected' : ''}>男</option>
                        <option value="女" ${student.gender === '女' ? 'selected' : ''}>女</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>年龄</label>
                    <input type="number" name="age" value="${student.age || ''}">
                </div>
                <div class="form-group">
                    <label>班级</label>
                    <select name="class_id" id="editClassSelect">
                        <option value="">请选择班级</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>籍贯</label>
                    <input type="text" name="native_place" value="${student.native_place || ''}">
                </div>
                <div class="form-group">
                    <label>毕业院校</label>
                    <input type="text" name="school" value="${student.school || ''}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>专业</label>
                    <input type="text" name="major" value="${student.major || ''}">
                </div>
                <div class="form-group">
                    <label>学历</label>
                    <select name="education">
                        <option value="">请选择</option>
                        <option value="中专" ${student.education === '中专' ? 'selected' : ''}>中专</option>
                        <option value="大专" ${student.education === '大专' ? 'selected' : ''}>大专</option>
                        <option value="本科" ${student.education === '本科' ? 'selected' : ''}>本科</option>
                        <option value="硕士" ${student.education === '硕士' ? 'selected' : ''}>硕士</option>
                        <option value="博士" ${student.education === '博士' ? 'selected' : ''}>博士</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>入学时间</label>
                    <input type="date" name="admission_time" value="${student.admission_time || ''}">
                </div>
                <div class="form-group">
                    <label>毕业时间</label>
                    <input type="date" name="graduation_time" value="${student.graduation_time || ''}">
                </div>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="updateStudent()">保存</button>
    `;

    showModal('编辑学生', content, footer);

    // 填充班级选项并选中当前班级
    setTimeout(() => {
        const select = document.getElementById('editClassSelect');
        if (select && classOptions.length > 0) {
            select.innerHTML = '<option value="">请选择班级</option>' + 
                classOptions.map(c => `<option value="${c.class_id}" ${c.class_id === student.class_id ? 'selected' : ''}>${c.class_name}</option>`).join('');
        }
    }, 50);
}

// 更新学生
async function updateStudent() {
    const form = document.getElementById('editStudentForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        if (value !== '') data[key] = value;
    });

    if (!data.student_name) {
        showToast('请输入学生姓名', 'error');
        return;
    }

    const studentId = data.student_id;
    delete data.student_id;

    try {
        await StudentAPI.update(parseInt(studentId), data);
        showToast('更新成功！', 'success');
        closeModal();
        loadStudents(currentStudentPage);
    } catch (error) {
        showToast(error.message || '更新失败', 'error');
    }
}

// 删除学生
async function deleteStudent(studentId) {
    if (!confirm(`确定要删除学号为 ${studentId} 的学生吗？`)) {
        return;
    }

    try {
        await StudentAPI.delete(studentId);
        showToast('删除成功！', 'success');
        loadStudents(currentStudentPage);
    } catch (error) {
        showToast(error.message || '删除失败', 'error');
    }
}

// 页面加载时自动渲染
renderStudentsPage();
