// 成绩管理页面逻辑
let scoreClassOptions = [];
let scoreStudentOptions = [];

// 渲染成绩管理页面
function renderScoresPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="margin-bottom: 20px;">成绩管理</h2>
        
        <div class="card">
            <div class="card-header">
                <span class="card-title">成绩录入</span>
                <div class="card-actions">
                    <button class="btn btn-success" onclick="refreshScores()">刷新</button>
                </div>
            </div>
            
            <div class="search-bar">
                <select id="scoreClassSelect" onchange="loadStudentsByClass()">
                    <option value="">选择班级</option>
                </select>
                <select id="scoreStudentSelect">
                    <option value="">选择学生</option>
                </select>
                <select id="examOrderSelect">
                    <option value="1">第1次考核</option>
                    <option value="2">第2次考核</option>
                    <option value="3">第3次考核</option>
                    <option value="4">第4次考核</option>
                    <option value="5">第5次考核</option>
                </select>
                <button class="btn btn-primary" onclick="queryScores()">查询</button>
            </div>
            
            <div class="table-container" id="scoreTable">
                <div class="empty-state">
                    <span>📋</span>
                    <p>请先选择班级和学生查询成绩</p>
                </div>
            </div>
        </div>
        
        <div class="card" style="margin-top: 20px;">
            <div class="card-header">
                <span class="card-title">班级成绩总览</span>
            </div>
            <div class="search-bar">
                <select id="overviewClassSelect">
                    <option value="">选择班级查看班级成绩</option>
                </select>
                <button class="btn btn-primary" onclick="queryClassScores()">查询班级成绩</button>
            </div>
            <div class="table-container" id="classScoreTable">
                <div class="empty-state">
                    <span>📊</span>
                    <p>请选择班级查看班级平均成绩</p>
                </div>
            </div>
        </div>
    `;

    loadScoreClassOptions();
}

// 加载班级选项
async function loadScoreClassOptions() {
    try {
        const res = await ClassAPI.getList();
        scoreClassOptions = res.data || [];
        
        const optionsHtml = '<option value="">选择班级</option>' + 
            scoreClassOptions.map(c => `<option value="${c.class_id}">${c.class_name}</option>`).join('');
        
        document.getElementById('scoreClassSelect').innerHTML = optionsHtml;
        document.getElementById('overviewClassSelect').innerHTML = optionsHtml;
    } catch (error) {
        console.log('加载班级失败');
    }
}

// 根据班级加载学生
async function loadStudentsByClass() {
    const classId = document.getElementById('scoreClassSelect').value;
    const studentSelect = document.getElementById('scoreStudentSelect');
    
    if (!classId) {
        studentSelect.innerHTML = '<option value="">选择学生</option>';
        return;
    }

    try {
        const res = await StudentAPI.search({ class_id: parseInt(classId) });
        scoreStudentOptions = res.data || [];
        
        const optionsHtml = '<option value="">选择学生</option>' + 
            scoreStudentOptions.map(s => `<option value="${s.student_id}">${s.student_name} (${s.student_id})</option>`).join('');
        
        studentSelect.innerHTML = optionsHtml;
    } catch (error) {
        studentSelect.innerHTML = '<option value="">加载失败</option>';
    }
}

// 查询单个学生成绩
async function queryScores() {
    const studentId = document.getElementById('scoreStudentSelect').value;
    const examOrder = document.getElementById('examOrderSelect').value;
    const table = document.getElementById('scoreTable');

    if (!studentId) {
        showToast('请选择学生', 'error');
        return;
    }

    showLoading(table);

    try {
        const res = await ScoreAPI.getByStudent(parseInt(studentId), parseInt(examOrder));
        const scores = Array.isArray(res.data) ? res.data : (res.data ? [res.data] : []);
        
        if (scores.length === 0 || (scores.length === 1 && !scores[0].score_id)) {
            showEmpty(table, '暂无成绩记录');
            
            // 显示录入表单
            setTimeout(() => {
                showScoreInputForm(studentId, examOrder);
            }, 100);
        } else {
            renderScoreTable(scores);
        }
    } catch (error) {
        showEmpty(table, '查询失败: ' + error.message);
    }
}

// 显示成绩录入/修改表单
function showScoreInputForm(studentId, examOrder) {
    const student = scoreStudentOptions.find(s => s.student_id == studentId);
    const studentName = student ? student.student_name : studentId;
    
    const content = `
        <form id="scoreForm">
            <input type="hidden" name="student_id" value="${studentId}">
            <input type="hidden" name="exam_order" value="${examOrder}">
            <div class="form-row">
                <div class="form-group">
                    <label>学生</label>
                    <input type="text" value="${studentName}" disabled>
                </div>
                <div class="form-group">
                    <label>考核次数</label>
                    <input type="text" value="第${examOrder}次考核" disabled>
                </div>
            </div>
            <div class="form-group">
                <label>成绩 (0-100) <span style="color:red">*</span></label>
                <input type="number" name="score" min="0" max="100" step="0.1" placeholder="请输入成绩" required>
            </div>
        </form>
    `;

    const footer = `
        <button class="btn" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="submitScore()">提交</button>
    `;

    showModal('成绩录入', content, footer);
}

// 提交成绩
async function submitScore() {
    const form = document.getElementById('scoreForm');
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });

    const score = parseFloat(data.score);
    if (isNaN(score) || score < 0 || score > 100) {
        showToast('成绩必须在0-100之间', 'error');
        return;
    }

    try {
        // 先尝试更新，如果失败则添加
        try {
            await ScoreAPI.update(data);
            showToast('成绩更新成功！', 'success');
        } catch (e) {
            await ScoreAPI.add(data);
            showToast('成绩录入成功！', 'success');
        }
        
        closeModal();
        queryScores();
    } catch (error) {
        showToast(error.message || '操作失败', 'error');
    }
}

// 渲染成绩表格
function renderScoreTable(scores) {
    const table = document.getElementById('scoreTable');
    table.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>学号</th>
                    <th>姓名</th>
                    <th>班级</th>
                    <th>考核次数</th>
                    <th>成绩</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                ${scores.map(s => `
                    <tr>
                        <td>${s.student_id || '-'}</td>
                        <td>${s.student_name || '-'}</td>
                        <td>${s.class_name || '-'}</td>
                        <td>第${s.exam_order}次</td>
                        <td><span class="${s.score >= 60 ? 'text-success' : 'text-danger'}">${s.score ?? '-'}</span></td>
                        <td class="table-actions">
                            <button class="btn btn-warning" onclick="editScore(${s.student_id}, ${s.exam_order})">修改</button>
                            <button class="btn btn-danger" onclick="deleteScore(${s.student_id}, ${s.exam_order})">删除</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        <div style="padding: 16px;">
            <button class="btn btn-primary" onclick="showScoreInputForm(${scores[0].student_id}, ${scores[0].exam_order})">添加本考核成绩</button>
        </div>
    `;
}

// 修改成绩
function editScore(studentId, examOrder) {
    document.getElementById('scoreStudentSelect').value = studentId;
    document.getElementById('examOrderSelect').value = examOrder;
    
    // 加载学生信息
    const student = scoreStudentOptions.find(s => s.student_id == studentId);
    if (student) {
        // 已选中
    }
    
    showScoreInputForm(studentId, examOrder);
}

// 删除成绩
async function deleteScore(studentId, examOrder) {
    if (!confirm(`确定要删除该成绩记录吗？`)) {
        return;
    }

    try {
        await ScoreAPI.delete(examOrder, studentId);
        showToast('删除成功！', 'success');
        queryScores();
    } catch (error) {
        showToast(error.message || '删除失败', 'error');
    }
}

// 查询班级成绩
async function queryClassScores() {
    const classId = document.getElementById('overviewClassSelect').value;
    const table = document.getElementById('classScoreTable');

    if (!classId) {
        showToast('请选择班级', 'error');
        return;
    }

    showLoading(table);

    try {
        const res = await ScoreAPI.getByClass(parseInt(classId));
        
        if (res.data && res.data.all_score && res.data.all_score.length > 0) {
            renderClassScoreTable(res.data);
        } else {
            showEmpty(table, '该班级暂无成绩记录');
        }
    } catch (error) {
        showEmpty(table, '查询失败: ' + error.message);
    }
}

// 渲染班级成绩表
function renderClassScoreTable(data) {
    const table = document.getElementById('classScoreTable');
    const avgScore = data.avg_score ? data.avg_score.toFixed(2) : '-';
    
    table.innerHTML = `
        <div style="margin-bottom: 16px; padding: 16px; background: #f5f5f5; border-radius: 8px;">
            <strong>班级平均分:</strong> ${avgScore}
        </div>
        <table>
            <thead>
                <tr>
                    <th>学号</th>
                    <th>姓名</th>
                    <th>考核次数</th>
                    <th>成绩</th>
                    <th>状态</th>
                </tr>
            </thead>
            <tbody>
                ${data.all_score.map(s => `
                    <tr>
                        <td>${s.student_id || '-'}</td>
                        <td>${s.student_name || '-'}</td>
                        <td>第${s.exam_order}次</td>
                        <td>${s.score ?? '-'}</td>
                        <td>${s.score >= 60 ? '<span style="color: green;">及格</span>' : '<span style="color: red;">不及格</span>'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// 刷新
function refreshScores() {
    queryScores();
}

// 页面加载时自动渲染
renderScoresPage();
