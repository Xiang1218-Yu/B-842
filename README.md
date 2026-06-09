# 村级管理系统 (Village Management System)

## 🧭 Project Type
- Type: **A) FULLSTACK_WEB** (frontend + backend + database)

## 🧩 技术栈
- **Frontend**: React 18 + React Router + TailwindCSS + Axios
- **Backend**: PHP 8.2 + Apache (RESTful API)
- **Database**: MySQL 8.0
- **Containerization**: Docker + Docker Compose

## 🚀 快速启动（唯一命令）

### 前置要求
- 安装 Docker Desktop 或 Docker Engine
- 确保端口 3000 和 8000 未被占用

### 启动步骤
1. 克隆或下载项目到本地
2. 在项目根目录执行以下命令：
   ```bash
   docker compose up
   ```
3. 等待所有服务启动完成（约 1-2 分钟）
4. 访问地址：
   - **Web 前端**: http://localhost:3000
   - **API 接口**: http://localhost:8000/api
   - **健康检查**: http://localhost:8000/api/health

### 停止服务
```bash
docker compose down
```

### 重新构建并启动
```bash
docker compose up --build
```

## 👤 测试账号
- **用户名**: `admin`
- **密码**: `admin123`

## 🔒 安全功能

### 已实现的安全措施
- ✅ **Session 认证** - 所有业务接口都需要登录
- ✅ **CSRF Token 保护** - 防止跨站请求伪造攻击
- ✅ **Rate Limiting** - 登录接口限制（5次/60秒），防止暴力破解
- ✅ **SQL 注入防护** - 使用 PDO 预处理语句
- ✅ **密码加密** - 使用 bcrypt 算法

### 安全测试
详细的安全测试指南请参考：
- [权限验证测试](AUTH_TEST_GUIDE.md)
- [CSRF 和 Rate Limiting 测试](CSRF_RATE_LIMIT_TEST.md)
- [安全审计报告](SECURITY_AUDIT_REPORT.md)

## ✅ 功能清单（逐条对齐 prompt.md）

### 核心功能
- [x] **F1: 村级联系人管理**
  - 联系人列表查看
  - 添加新联系人（姓名、电话、地址、职务、备注）
  - 编辑联系人信息
  - 删除联系人

- [x] **F2: 死亡人口登记**
  - 死亡登记列表查看
  - 新增死亡登记（姓名、身份证号、死亡日期、死因、家属联系方式）
  - 编辑死亡登记信息
  - 删除死亡记录

- [x] **F3: 后台管理功能**
  - 管理员登录认证
  - 数据管理面板
  - 系统概览统计

- [x] **F4: 其他村级常见功能**
  - 人口统计（按性别、年龄段分类）
  - 村务公告发布与管理
  - 系统数据概览

## 🔎 自测说明

### 成功路径
1. **启动测试**
   ```bash
   docker compose up
   ```
   观察日志输出，确认 frontend、backend、db 三个服务都启动成功

2. **登录测试**
   - 访问 http://localhost:3000
   - 输入用户名 `admin`，密码 `admin123`
   - 点击"登录"按钮
   - 预期：成功进入系统首页

2.5 **API 测试**（可选）
   ```bash
   # 健康检查
   curl http://localhost:8000/api/health

   # 登录测试
   curl -X POST http://localhost:8000/api/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}'

   # 预期返回：{"success":true,"data":{"id":1,"username":"admin","name":"系统管理员"},"message":"Login successful"}
   ```

3. **联系人管理测试**
   - 点击导航栏"联系人"
   - 点击"添加联系人"按钮
   - 填写表单：姓名、电话（必填），地址、职务、备注（选填）
   - 点击"保存"
   - 预期：新联系人出现在列表中

4. **死亡登记测试**
   - 点击导航栏"死亡登记"
   - 点击"新增登记"按钮
   - 填写逝者信息
   - 点击"保存"
   - 预期：新登记出现在列表中

5. **人口统计测试**
   - 点击导航栏"人口统计"
   - 预期：显示各类人口统计数据卡片

6. **公告管理测试**
   - 点击导航栏"村务公告"
   - 点击"发布公告"按钮
   - 填写标题、内容、发布日期
   - 点击"发布"
   - 预期：新公告卡片出现在列表中

### 失败路径
1. **登录失败**
   - 输入错误的用户名或密码
   - 预期：显示错误提示"用户名或密码错误"

2. **表单验证**
   - 在添加联系人不填写必填项（姓名、电话）
   - 预期：浏览器显示必填字段提示

3. **删除确认**
   - 点击删除按钮时
   - 预期：弹出确认对话框，取消后不删除

### 边界/异常
- 数据库连接失败时，前端显示加载动画或错误提示
- API 请求失败时，显示友好的错误消息

## 🧾 证据文件（截图/录屏）

### 目录结构
- `evidence/01_docker_status.txt` - Docker Compose 服务状态
- `evidence/02_login_page.png` - 登录页面
- `evidence/03_dashboard.png` - 系统首页/仪表盘
- `evidence/04_contacts_toast.png` - 联系人管理 + Toast 提示
- `evidence/05_confirm_dialog.png` - 现代化确认弹窗
- `evidence/06_death_registry.png` - 死亡登记页面
- `evidence/07_events.png` - 村务公告页面
- `evidence/08_login_failed.png` - 登录失败提示
- `evidence/auth_verification_test.md` - 权限验证测试记录
- `evidence/fix.md` - 修复会话轨迹

## 📁 项目结构

```
.
├── README.md              # 项目说明文档
├── docker-compose.yml     # Docker Compose 配置
├── prompt.md              # 原始需求文档
├── CONSTRAINTS.md         # 交付约束文档
├── CLAUDE.md              # 项目操作规范
├── evidence/              # 证据文件目录
│
├── backend/               # PHP 后端
│   ├── Dockerfile
│   ├── init.sql          # 数据库初始化脚本
│   └── src/
│       ├── index.php     # API 路由入口
│       ├── .htaccess     # URL 重写规则
│       └── api/          # API 端点
│           ├── config.php     # 公共配置 + 认证/CSRF/限流
│           ├── health.php     # 健康检查
│           ├── login.php      # 登录
│           ├── logout.php     # 登出
│           ├── csrf-token.php # CSRF Token 获取
│           ├── stats.php      # 统计数据
│           ├── contacts.php   # 联系人 CRUD
│           ├── deaths.php     # 死亡登记 CRUD
│           ├── population.php # 人口统计
│           └── events.php     # 公告 CRUD
│
└── frontend/              # React 前端
    ├── Dockerfile
    ├── package.json
    ├── .env
    └── src/
        ├── index.js
        ├── index.css
        ├── App.js
        ├── App.css
        ├── tailwind.config.js
        ├── api/
        │   └── axios.js      # Axios 实例配置
        └── components/
            ├── LoginPage.js
            ├── Dashboard.js
            ├── Contacts.js
            ├── DeathRegistry.js
            ├── Population.js
            ├── Events.js
            ├── Toast.js          # 现代化通知提示组件
            └── ConfirmDialog.js  # 现代化确认弹窗组件
```

## 🔧 端口说明

| 服务 | 容器端口 | 宿主机端口 | 说明 |
|------|---------|-----------|------|
| frontend | 3000 | 3000 | React Web 应用 |
| backend | 80 | 8000 | PHP Apache 服务器 |
| db | 3306 | - | MySQL 数据库（仅内部访问） |

## 💾 数据持久化

- MySQL 数据通过 Docker Volume 持久化
- Volume 名称: `mysql_data`
- 停止容器后数据不会丢失

## 🎨 UI 设计特点

- 现代化卡片式布局
- TailwindCSS 响应式设计
- 渐变色主题（蓝紫色系）
- Hover 动画效果
- 表单验证提示
- Loading 状态显示
- **现代化 Toast 通知**（替代原生 alert）
- **现代化确认弹窗**（替代原生 confirm）

## 📝 API 端点列表

| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/health` | GET | 健康检查 | 否 |
| `/api/login` | POST | 用户登录 | 否 |
| `/api/logout` | POST | 用户登出 | 是 |
| `/api/csrf-token` | GET | 获取 CSRF Token | 是 |
| `/api/stats` | GET | 系统统计 | 是 |
| `/api/contacts` | GET/POST/PUT/DELETE | 联系人 CRUD | 是 |
| `/api/deaths` | GET/POST/PUT/DELETE | 死亡登记 CRUD | 是 |
| `/api/population` | GET | 人口统计 | 是 |
| `/api/events` | GET/POST/PUT/DELETE | 公告 CRUD | 是 |
