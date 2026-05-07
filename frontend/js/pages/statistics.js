// 统计分析页面逻辑

// 渲染统计分析页面
function renderStatisticsPage() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="margin-bottom: 20px;">统计分析</h2>
        
        <div class="card">
            <div class="card-header">
                <span class="card-title">班级男女比例</span>
                <button class="btn btn-primary" onclick="loadGenderStats()">刷新</button>
            </div>
            <div class="chart-card" id="genderChart">
                <div class="loading"></div>
            </div>
        </div>
        
        <div class="card" style="margin-top: 20px;">
            <div class="card-header">
                <span class="card-title">班级平均分统计</span>
                <button class="btn btn-primary" onclick="loadClassAvgScore()">刷新</button>
            </div>
            <div class="chart-card" id="classAvgChart">
                <div class="loading"></div>
            </div>
        </div>
        
        <div class="card" style="margin-top: 20px;">
            <div class="card-header">
                <span class="card-title">各分数段学生分布</span>
            </div>
            <div style="display: flex; gap: 16px; margin-bottom: 20px;">
                <input type="number" id="minScoreInput" placeholder="最低分数" value="60" style="padding: 10px; border: 1px solid #e8e8e8; border-radius: 8px; width: 150px;">
                <button class="btn btn-primary" onclick="loadScoreDistribution()">查询</button>
            </div>
            <div class="chart-card" id="scoreDistChart">
                <div class="loading"></div>
            </div>
        </div>
        
        <div class="card" style="margin-top: 20px;">
            <div class="card-header">
                <span class="card-title">薪资前5名</span>
                <button class="btn btn-primary" onclick="loadTopSalary()">刷新</button>
            </div>
            <div class="table-container" id="topSalaryTable">
                <div class="loading"></div>
            </div>
        </div>
        
        <div class="card" style="margin-top: 20px;">
            <div class="card-header">
                <span class="card-title">不及格学生统计</span>
            </div>
            <div style="display: flex; gap: 16px; margin-bottom: 20px;">
                <input type="number" id="failTimesInput" placeholder="不及格次数" value="1" style="padding: 10px; border: 1px solid #e8e8e8; border-radius: 8px; width: 150px;">
                <button class="btn btn-primary" onclick="loadFailStudents()">查询</button>
            </div>
            <div class="table-container" id="failStudentsTable">
                <div class="loading"></div>
            </div>
        </div>
    `;

    // 加载所有统计
    loadGenderStats();
    loadClassAvgScore();
    loadScoreDistribution();
    loadTopSalary();
    loadFailStudents();
}

// 加载班级男女比例
async function loadGenderStats() {
    const chart = document.getElementById('genderChart');
    
    try {
        const res = await StatisticAPI.genderByClass();
        const data = res.data || [];
        
        if (data.length === 0) {
            chart.innerHTML = '<div class="empty-state"><span>📊</span><p>暂无数据</p></div>';
            return;
        }
        
        // 渲染柱状图
        const maxValue = Math.max(...data.map(d => Math.max(d.男 || 0, d.女 || 0)));
        
        chart.innerHTML = `
            <div class="bar-chart">
                ${data.map(d => {
                    const maleHeight = maxValue > 0 ? ((d.男 || 0) / maxValue * 150) : 0;
                    const femaleHeight = maxValue > 0 ? ((d.女 || 0) / maxValue * 150) : 0;
                    return `
                        <div class="bar-item">
                            <div style="display: flex; gap: 4px; align-items: flex-end;">
                                <div class="bar" style="background: #4a90d9; height: ${maleHeight}px;">
                                    <span class="bar-value">${d.男 || 0}</span>
                                </div>
                                <div class="bar" style="background: #ff7875; height: ${femaleHeight}px;">
                                    <span class="bar-value">${d.女 || 0}</span>
                                </div>
                            </div>
                            <span class="bar-label">${d.班级 || d.class_name || '-'}</span>
                        </div>
                    `;
                }).join('')}
            </div>
            <div style="display: flex; justify-content: center; gap: 24px; margin-top: 16px;">
                <span style="display: flex; align-items: center; gap: 8px;">
                    <span style="width: 12px; height: 12px; background: #4a90d9; border-radius: 2px;"></span>
                    男
                </span>
                <span style="display: flex; align-items: center; gap: 8px;">
                    <span style="width: 12px; height: 12px; background: #ff7875; border-radius: 2px;"></span>
                    女
                </span>
            </div>
        `;
    } catch (error) {
        chart.innerHTML = '<div class="empty-state"><span>❌</span><p>加载失败</p></div>';
    }
}

// 加载班级平均分
async function loadClassAvgScore() {
    const chart = document.getElementById('classAvgChart');
    
    try {
        const res = await StatisticAPI.classAvgScore();
        const data = res.data || [];
        
        if (data.length === 0) {
            chart.innerHTML = '<div class="empty-state"><span>📊</span><p>暂无数据</p></div>';
            return;
        }
        
        const maxValue = Math.max(...data.map(d => d.平均分 || 0), 100);
        
        chart.innerHTML = `
            <div class="bar-chart">
                ${data.map(d => {
                    const height = (d.平均分 || 0) / maxValue * 150;
                    const color = d.平均分 >= 60 ? '#52c41a' : '#ff4d4f';
                    return `
                        <div class="bar-item">
                            <div class="bar" style="background: ${color}; height: ${height}px;">
                                <span class="bar-value">${(d.平均分 || 0).toFixed(1)}</span>
                            </div>
                            <span class="bar-label">${d.班级 || '-'}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    } catch (error) {
        chart.innerHTML = '<div class="empty-state"><span>❌</span><p>加载失败</p></div>';
    }
}

// 加载分数分布
async function loadScoreDistribution() {
    const chart = document.getElementById('scoreDistChart');
    const minScore = document.getElementById('minScoreInput').value || 60;
    
    try {
        const res = await StatisticAPI.scoreRange(parseFloat(minScore));
        const data = res.data || [];
        
        if (data.length === 0) {
            chart.innerHTML = '<div class="empty-state"><span>📊</span><p>暂无数据</p></div>';
            return;
        }
        
        const maxValue = Math.max(...data.map(d => d.人数 || 0), 1);
        
        chart.innerHTML = `
            <div class="bar-chart">
                ${data.map(d => {
                    const height = (d.人数 || 0) / maxValue * 150;
                    return `
                        <div class="bar-item">
                            <div class="bar" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); height: ${height}px;">
                                <span class="bar-value">${d.人数 || 0}</span>
                            </div>
                            <span class="bar-label">${d.分数段 || d.exam_order ? '第' + d.exam_order + '次' : '-'}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    } catch (error) {
        chart.innerHTML = '<div class="empty-state"><span>❌</span><p>加载失败</p></div>';
    }
}

// 加载薪资前5
async function loadTopSalary() {
    const table = document.getElementById('topSalaryTable');
    
    try {
        const res = await StatisticAPI.topSalary();
        const data = res.data || [];
        
        if (data.length === 0) {
            showEmpty(table, '暂无数据');
            return;
        }
        
        table.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>排名</th>
                        <th>学号</th>
                        <th>姓名</th>
                        <th>班级</th>
                        <th>公司</th>
                        <th>薪资 (元/月)</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.slice(0, 5).map((d, i) => `
                        <tr>
                            <td><span style="background: ${i === 0 ? '#ffd700' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : '#f0f0f0'}; padding: 4px 8px; border-radius: 4px; font-weight: bold;">${i + 1}</span></td>
                            <td>${d.student_id || '-'}</td>
                            <td>${d.student_name || '-'}</td>
                            <td>${d.class_name || '-'}</td>
                            <td>${d.company || '-'}</td>
                            <td style="color: #52c41a; font-weight: bold;">${d.salary ? d.salary.toLocaleString() : '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        showEmpty(table, '加载失败');
    }
}

// 加载不及格学生
async function loadFailStudents() {
    const table = document.getElementById('failStudentsTable');
    const failTimes = document.getElementById('failTimesInput').value || 1;
    
    try {
        const res = await StatisticAPI.failStudents(parseInt(failTimes));
        const data = res.data || [];
        
        if (data.length === 0) {
            showEmpty(table, '暂无不及格学生');
            return;
        }
        
        table.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>学号</th>
                        <th>姓名</th>
                        <th>班级</th>
                        <th>不及格次数</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(d => `
                        <tr>
                            <td>${d.student_id || '-'}</td>
                            <td>${d.student_name || '-'}</td>
                            <td>${d.class_name || '-'}</td>
                            <td><span style="color: #ff4d4f; font-weight: bold;">${d.不及格次数 || d.fail_count || 0}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        showEmpty(table, '加载失败');
    }
}

// 页面加载时自动渲染
renderStatisticsPage();
