# 沃林学生管理系统 v2.0

> 企业级 FastAPI 架构 | RESTful API | JWT 认证 | AI 大模型分析

---

## 一、架构总览

```
 ┌──────────────────────────────────────────────────────────┐
 │                    前端 (frontend/)                        │
 │          纯 HTML/CSS/JS · 角色权限 · 响应式               │
 └──────────────────────┬───────────────────────────────────┘
                        │ HTTP (Fetch API)
 ┌──────────────────────▼───────────────────────────────────┐
 │                路由层 (routers/)                           │
 │          FastAPI Router · 参数校验 · 路由分发              │
 └──────────────────────┬───────────────────────────────────┘
                        │
 ┌──────────────────────▼───────────────────────────────────┐
 │                业务服务层 (services/)                      │
 │         登录认证 · CRUD 逻辑 · 统计分析 · AI 调用         │
 └──────────────────────┬───────────────────────────────────┘
                        │
 ┌──────────────────────▼───────────────────────────────────┐
 │              数据访问层 (dao/)                             │
 │           BaseDAO 基类 · CRUD · 分页 · 逻辑删除           │
 └──────────────────────┬───────────────────────────────────┘
                        │
 ┌──────────────────────▼───────────────────────────────────┐
 │           数据模型层 (models/) · 校验层 (schemas/)         │
 └──────────────────────┬───────────────────────────────────┘
                        │ SQLAlchemy
 ┌──────────────────────▼───────────────────────────────────┐
 │                  MySQL 数据库 (7张表)                      │
 └──────────────────────────────────────────────────────────┘
```

## 二、目录结构

```
Project_04201/
├── main.py                    # 应用入口（路由注册 + 中间件 + 静态文件）
├── config/
│   └── settings.py            # 全局配置（数据库/JWT/AI）
├── database.py                 # SQLAlchemy 引擎与会话
├── routers/                    # API 路由层
│   ├── auth.py                # POST /auth/login
│   ├── students.py            # CRUD /students
│   ├── teachers.py            # CRUD /teachers
│   ├── classes.py             # CRUD /classes
│   ├── scores.py              # CRUD /scores
│   ├── employment.py          # CRUD /employments
│   ├── statistics.py          # 8个统计 /statistics/*
│   ├── users.py               # 用户管理 /users
│   └── ai_router.py           # AI 接口 /ai/*
├── services/                   # 业务逻辑层（新增）
│   ├── auth_service.py        # 登录/用户管理
│   ├── student_service.py
│   ├── teacher_service.py
│   ├── class_service.py
│   ├── score_service.py
│   ├── employment_service.py
│   ├── statistic_service.py
│   └── ai_service.py          # AI 分析服务
├── dao/                        # 数据访问层
│   ├── base.py                # BaseDAO 通用基类
│   ├── user_dao.py
│   ├── student_dao.py
│   ├── teacher_dao.py
│   ├── class_dao.py
│   ├── score_dao.py
│   ├── employment_dao.py
│   ├── statistic_dao.py
│   └── role_dao.py
├── models/
│   └── table.py               # 7张 ORM 模型 + to_dict()
├── schemas/                    # Pydantic 数据校验
│   ├── common.py              # 登录/分页请求
│   ├── user.py / student.py / teacher.py / class_.py
│   ├── score.py / employment.py / role.py
│   └── ai.py                  # AI 请求/响应
├── ai/                         # AI 大模型模块（新增）
│   ├── llm.py                 # LLM 调用客户端（DeepSeek/OpenAI）
│   ├── prompts.py             # 提示词模板
│   └── agents/
│       └── student_analysis.py # 学生分析 Agent
├── middleware/
│   ├── auth.py                # JWT 认证中间件（白名单放行）
│   └── error_handler.py       # 全局异常处理
├── utils/
│   ├── jwt.py                 # Token 创建/解码
│   ├── password.py            # bcrypt 密码哈希
│   └── response.py            # 统一响应格式
├── frontend/                   # 前端 SPA
│   ├── index.html / dashboard.html
│   ├── css/style.css
│   └── js/ (api.js / auth.js / common.js / pages/)
├── log/                        # 日志目录
├── scripts/init_db.py          # 数据库初始化脚本
├── Dockerfile                  # Docker 容器化
├── docker-compose.yml          # 一键部署
└── requirements.txt            # 依赖清单
```

## 三、API 接口清单

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/auth/login` | 用户登录 |

### 学生管理 (`/students`)
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/students` | 分页查询 |
| GET | `/students/{id}` | 获取单个 |
| POST | `/students` | 新增 |
| PUT | `/students/{id}` | 修改 |
| DELETE | `/students/{id}` | 删除 |
| POST | `/students/search` | 多关键词搜索 |

### 教师管理 (`/teachers`) · 班级管理 (`/classes`) · 成绩管理 (`/scores`)
同上 CRUD 模式

### 就业管理 (`/employments`)
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/employments/redundant` | 冗余信息查询 |

### 统计分析 (`/statistics/*`)
8 个统计接口（年龄、班级统计、成绩排名、薪资排行、就业时长等）

### AI 智能 (`/ai/*`)
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/ai/chat` | 通用对话 |
| POST | `/ai/analyze` | 智能分析（成绩/就业/班级报告） |
| GET | `/ai/status` | 查看 AI 服务状态 |

## 四、快速启动

```bash
# 1. 安装依赖
pip install -r requirements.txt

# 2. 配置 .env
cp .env .env.local  # 按需修改

# 3. 启动
python main.py

# 4. 访问
# http://127.0.0.1:8886/frontend/index.html
# http://127.0.0.1:8886/docs (API 文档)
```

## 五、Docker 一键部署

```bash
docker-compose up -d
```

## 六、AI 功能配置

在 `.env` 中配置：
```ini
AI_PROVIDER=deepseek
AI_API_KEY=sk-your-api-key-here
AI_MODEL=deepseek-chat
```

未配置 API Key 时自动进入模拟模式。
