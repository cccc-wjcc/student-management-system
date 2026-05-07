// 就业管理页面逻辑
let employmentClassOptions = [];

// 渲染就业管理页面
function renderEmploymentPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="margin-bottom: 20px;">就业管理</h2>
        
        <div class="card">
            <div class="card-header">
                <span class="card-title">就业信息</span>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="showAddEmploymentModal()">添加就业信息</button>
                    <button class="btn btn-success" onclick="searchEmployment()">刷新</button>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" id="searchCompany" placeholder="搜索公司名称...">
                <input type="number" id="searchMinSalary" placeholder="最低薪资" style="width: 120px;">
                <input type="number" id="searchMaxSalary" placeholder="最高薪资" style="width: 120px;">
                <button class="btn btn-primary" onclick="searchEmployment()">搜索</button>
            </div>
            
            <div class="table-container" id="employmentTable">
                <div class="loading"></div>
            </div>
        </div>
    `;

    searchEmployment();
}

// 搜索就业信息
async function searchEmployment() {
    const company = document.getElementById('searchCompany').value.trim();
    const minSalary = document.getElementById('searchMinSalary').value;
    const maxSalary = document.getElementById('searchMaxSalary').value;
    
    const params = {};
    if (company) params.company = company;
    if (minSalary) params.min_salary = parseFloat(minSalary);
    if (maxSalary) params.max_salary = parseFloat(maxSalary);

    const table = document.getElementById('employmentTable');
    showLoading(table);

    try {
        const res = await EmploymentAPI.search(params);
        const list = Array.isArray(res.data) ? res.data : [];
        
        if (list.length === 0) {
            showEmpty(table, '暂无就业信息');
        } else {
            renderEmploymentTable(list);
        }
    } catch (error) {
        showEmpty(table, '加载失败: ' + error.message);
    }
}

// 渲染就业表格
function renderEmploymentTable(list) {
    const table = document.getElementById('employmentTable');
    table.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>学号</th>
                    <th>姓名</th>
                    <th>班级</th>
                    <th>就业公司</th>
                    <th>薪资</th>
                    <th>就业开放时间</th>
                    <th>Offer时间</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${list.map(e => `
                    <tr>
                        <td>${e.student_id || '-'}</td>
                        <td>${e.student_name || '-'}</td>
                        <td>${e.class_name || '-'}</td>
                        <td>${e.company || '-'}</td>
                        <td>${e.salary ? e.salary.toLocaleString() + '元' : '-'}</td>
                        <td>${formatDate(e.open_time)}</td>
                        <td>${formatDate(e.offer_time)}</td>
                        <td class="table-actions">
                            <button class="btn btn-danger" onclick="deleteEmployment(${e.employment_id})">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// 添加就业信息弹窗
async function showAddEmploymentModal() {
    // 加载班级和学生选项
    await loadEmploymentOptions();

    const content = `
        <form id="addEmploymentForm">
            <div class="form-row">
                <div class="form-group">
                    <label>学号 <span style="color:red">*</span></label>
                    <input type="number" name="student_id" placeholder="输入学号" required onchange="autoFillStudentInfo(this.value)">
                </div>
                <div class="form-group">
                    <label>姓名 <span style="color:red">*</span></label>
                    <input type="text" name="student_name" placeholder="输入姓名" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>班级 <span style="color:red">*</span></label>
                    <select name="class_id" id="employmentClassSelect" required onchange="autoFillClassName()">
                        <option value="">请选择班级</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>班级名称</label>
                    <input type="text" name="class_name" id="classNameInput" placeholder="自动填充">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>就业公司</label>
                    <input type="text" name="company" placeholder="输入公司名称">
                </div>
                <div class="form-group">
                    <label>薪资 (元/月)</label>
                    <input type="number" name="salary" placeholder="输入薪资">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>就业开放时间</label>
                    <input type="date" name="open_time">
                </div>
                <div class="form-group">
                    <label>Offer下发时间</label>
                    <input type="date" name="offer_time">
                </div>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="addEmployment()">添加</button>
    `;

    showModal('添加就业信息', content, footer);

    // 填充班级选项
    setTimeout(() => {
        const select = document.getElementById('employmentClassSelect');
        if (select && employmentClassOptions.length > 0) {
            select.innerHTML = '<option value="">请选择班级</option>' + 
                employmentClassOptions.map(c => `<option value="${c.class_id}">${c.class_name}</option>`).join('');
        }
    }, 50);
}

// 加载就业相关选项
async function loadEmploymentOptions() {
    try {
        const res = await ClassAPI.getList();
        employmentClassOptions = res.data || [];
    } catch (error) {
        employmentClassOptions = [];
    }
}

// 自动填充学生信息
async function autoFillStudentInfo(studentId) {
    if (!studentId) return;
    
    try {
        const res = await StudentAPI.getById(parseInt(studentId));
        if (res.data) {
            const student = res.data;
            document.querySelector('[name="student_name"]').value = student.student_name || '';
            
            // 如果有班级，自动选中
            if (student.class_id) {
                const classSelect = document.getElementById('employmentClassSelect');
                classSelect.value = student.class_id;
                autoFillClassName();
            }
        }
    } catch (error) {
        console.log('获取学生信息失败');
    }
}

// 自动填充班级名称
function autoFillClassName() {
    const classId = document.getElementById('employmentClassSelect').value;
    const classNameInput = document.getElementById('classNameInput');
    
    if (classId) {
        const cls = employmentClassOptions.find(c => c.class_id == classId);
        if (cls) {
            classNameInput.value = cls.class_name || '';
        }
    }
}

// 添加就业信息
async function addEmployment() {
    const form = document.getElementById('addEmploymentForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        if (value !== '') data[key] = value;
    });

    if (!data.student_id || !data.student_name) {
        showToast('请填写学号和姓名', 'error');
        return;
    }

    try {
        await EmploymentAPI.add(data);
        showToast('添加成功！', 'success');
        closeModal();
        searchEmployment();
    } catch (error) {
        showToast(error.message || '添加失败', 'error');
    }
}

// 删除就业信息
async function deleteEmployment(employmentId) {
    if (!confirm('确定要删除该就业信息吗？')) {
        return;
    }

    try {
        await EmploymentAPI.delete(employmentId);
        showToast('删除成功！', 'success');
        searchEmployment();
    } catch (error) {
        showToast(error.message || '删除失败', 'error');
    }
}

// 页面加载时自动渲染
renderEmploymentPage();
