// 通用工具函数

// 显示提示消息
function showToast(message, type = 'success') {
    // 移除已存在的toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // 触发动画
    setTimeout(() => toast.classList.add('show'), 10);
    
    // 3秒后移除
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 格式化日期
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

// 格式化数字
function formatNumber(num) {
    if (num === null || num === undefined) return '-';
    return Number(num).toLocaleString();
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 构建分页信息
function buildPagination(total, page, size, callback) {
    const totalPages = Math.ceil(total / size);
    let html = `
        <button ${page <= 1 ? 'disabled' : ''} onclick="${callback}(${page - 1})">上一页</button>
    `;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= page - 2 && i <= page + 2)) {
            html += `<button class="${i === page ? 'active' : ''}" onclick="${callback}(${i})">${i}</button>`;
        } else if (i === page - 3 || i === page + 3) {
            html += `<span>...</span>`;
        }
    }
    
    html += `<button ${page >= totalPages ? 'disabled' : ''} onclick="${callback}(${page + 1})">下一页</button>`;
    html += `<span>共 ${total} 条</span>`;
    
    return html;
}

// 显示加载状态
function showLoading(element) {
    element.innerHTML = '<div class="loading">加载中...</div>';
}

// 显示空状态
function showEmpty(element, message = '暂无数据') {
    element.innerHTML = `<div class="empty-state"><span>📭</span><p>${message}</p></div>`;
}

// 创建模态框
function createModal(title, content, footer = '') {
    return `
        <div class="modal-overlay" id="modalOverlay">
            <div class="modal">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
            </div>
        </div>
    `;
}

// 显示模态框
function showModal(title, content, footer = '') {
    const modalHtml = createModal(title, content, footer);
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    setTimeout(() => {
        document.getElementById('modalOverlay').classList.add('active');
    }, 10);
}

// 关闭模态框
function closeModal() {
    const modal = document.getElementById('modalOverlay');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

// 点击遮罩关闭
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        closeModal();
    }
});

// ESC关闭模态框
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// 生成表单HTML
function generateFormField(label, name, type = 'text', required = false, options = null, value = '') {
    if (options) {
        // 下拉选择
        let opts = options.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('');
        return `
            <div class="form-group">
                <label>${label}</label>
                <select name="${name}" ${required ? 'required' : ''}>
                    <option value="">请选择</option>
                    ${opts}
                </select>
            </div>
        `;
    }
    
    return `
        <div class="form-group">
            <label>${label}</label>
            <input type="${type}" name="${name}" value="${value}" ${required ? 'required' : ''}>
        </div>
    `;
}

// 确认对话框
function confirm(message) {
    return confirm(message);
}

// 生成唯一ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
