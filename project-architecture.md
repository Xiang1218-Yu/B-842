# 村级管理系统 — 项目架构文档

## 一、项目概览

本系统是一个**村级信息管理平台**，采用前后端分离架构，通过 Docker Compose 编排部署。系统提供联系人管理、死亡人口登记、人口统计、村务公告发布等功能模块，面向村级管理人员使用。

| 维度 | 技术选型 |
|------|----------|
| 前端 | React 18 + React Router 6 + Axios + Tailwind CSS |
| 后端 | PHP 8.2 + Apache（原生，无框架） |
| 数据库 | MySQL 8.0 |
| 部署 | Docker Compose（三容器：frontend / backend / db） |

---

## 二、项目目录结构

```
B-842_spring/
├── backend/
│   ├── src/
│   │   ├── index.php            # API 路由入口
│   │   ├── .htaccess            # Apache URL 重写规则
│   │   └── api/
│   │       ├── config.php       # 全局配置（DB、CORS、CSRF、限流、认证）
│   │       ├── login.php        # 登录接口
│   │       ├── logout.php       # 登出接口
│   │       ├── csrf-token.php   # CSRF 令牌获取接口
│   │       ├── health.php       # 健康检查接口
│   │       ├── stats.php        # 统计概览接口
│   │       ├── contacts.php     # 联系人 CRUD 接口
│   │       ├── deaths.php       # 死亡登记 CRUD 接口
│   │       ├── population.php   # 人口统计接口
│   │       └── events.php       # 村务公告 CRUD 接口
│   ├── init.sql                 # 数据库初始化脚本
│   └── Dockerfile               # PHP+Apache 镜像构建
├── frontend/
│   ├── public/
│   │   └── index.html           # SPA 入口 HTML
│   ├── src/
│   │   ├── index.js             # React 应用入口
│   │   ├── App.js               # 根组件（路由 + 认证状态管理）
│   │   ├── App.css              # 全局样式
│   │   ├── index.css            # Tailwind 基础样式
│   │   ├── api/
│   │   │   └── axios.js         # Axios 实例 + CSRF 拦截器
│   │   └── components/
│   │       ├── LoginPage.js     # 登录页
│   │       ├── Dashboard.js     # 仪表盘首页
│   │       ├── Contacts.js      # 联系人管理页
│   │       ├── DeathRegistry.js # 死亡登记页
│   │       ├── Population.js    # 人口统计页
│   │       ├── Events.js        # 村务公告页
│   │       ├── ConfirmDialog.js # 确认弹窗组件
│   │       └── Toast.js         # 消息提示组件
│   ├── .env.production          # 生产环境变量
│   ├── Dockerfile               # Node 构建镜像
│   ├── package.json             # 前端依赖配置
│   ├── tailwind.config.js       # Tailwind 配置
│   └── postcss.config.js        # PostCSS 配置
├── docker-compose.yml           # 容器编排配置
├── .gitignore
└── README.md
```

---

## 三、系统功能模块

| 模块 | 功能描述 | 对应前端组件 | 对应后端接口 |
|------|----------|-------------|-------------|
| 用户认证 | 登录/登出，Session 管理 | `LoginPage` | `/login`, `/logout` |
| 系统概览 | 展示联系人、死亡登记、人口、公告的统计卡片 | `Dashboard` | `/stats` |
| 联系人管理 | 村级联系人的增删改查 | `Contacts` | `/contacts` |
| 死亡登记 | 死亡人口信息的增删改查 | `DeathRegistry` | `/deaths` |
| 人口统计 | 展示人口性别与年龄分布统计 | `Population` | `/population` |
| 村务公告 | 公告的发布、编辑、删除 | `Events` | `/events` |
| 健康检查 | 服务与数据库连通性检测 | — | `/health` |
| CSRF 令牌 | 获取/刷新 CSRF Token | `axios.js`（自动） | `/csrf-token` |

---

## 四、后端架构

### 4.1 API 路由机制

后端采用**自定义路由分发**模式，核心入口为 `index.php`：

1. Apache 通过 `.htaccess` 将所有非文件/非目录请求重写到 `index.php`
2. `index.php` 解析请求路径，去掉 `/api` 前缀后匹配路由表
3. 路由表以关联数组形式定义，将路径映射到对应的 API 文件
4. 匹配成功则 `require_once` 引入对应文件执行，否则返回 404

**路由表：**

| 路径 | 映射文件 | HTTP 方法 |
|------|----------|-----------|
| `/health` | `api/health.php` | GET |
| `/login` | `api/login.php` | POST |
| `/csrf-token` | `api/csrf-token.php` | GET |
| `/stats` | `api/stats.php` | GET |
| `/contacts` | `api/contacts.php` | GET / POST / PUT / DELETE |
| `/deaths` | `api/deaths.php` | GET / POST / PUT / DELETE |
| `/population` | `api/population.php` | GET |
| `/events` | `api/events.php` | GET / POST / PUT / DELETE |

### 4.2 请求处理流程

```
HTTP 请求
  → Apache (.htaccess 重写)
  → index.php (路由分发)
  → api/xxx.php (业务处理)
    → config.php (公共配置加载)
      → session_start()
      → CORS 头设置
      → OPTIONS 预检处理
    → requireAuth() (认证检查)
    → requireCSRF() (CSRF 校验，仅写操作)
    → getDB() (获取 PDO 数据库连接)
    → getInput() (解析 JSON 请求体)
    → 业务逻辑 (SQL 操作)
    → jsonResponse() (统一 JSON 响应)
```

### 4.3 统一响应格式

所有 API 返回统一的 JSON 结构：

```json
{
  "success": true|false,
  "data": {} | null,
  "message": "描述信息"
}
```

通过 `jsonResponse($success, $data, $message, $statusCode)` 函数封装，自动设置 HTTP 状态码和 Content-Type 头。

### 4.4 数据库连接

- 使用 **PDO** 扩展连接 MySQL，配置项从环境变量读取
- DSN: `mysql:host={DB_HOST};dbname={DB_NAME};charset=utf8mb4`
- PDO 选项：
  - `ERRMODE_EXCEPTION`：异常模式
  - `FETCH_ASSOC`：关联数组取值
  - `EMULATE_PREPARES = false`：禁用模拟预处理，使用真正的预处理语句防 SQL 注入

---

## 五、数据库设计

### 5.1 ER 关系

系统共 4 张表，各表之间无外键关联，为独立的数据实体：

```
┌─────────────┐   ┌─────────────────┐   ┌─────────────┐   ┌─────────────┐
│    users     │   │    contacts     │   │death_registry│   │   events    │
├─────────────┤   ├─────────────────┤   ├─────────────┤   ├─────────────┤
│ id (PK)     │   │ id (PK)         │   │ id (PK)     │   │ id (PK)     │
│ username    │   │ name            │   │ name        │   │ title       │
│ password    │   │ phone           │   │ id_number   │   │ content     │
│ name        │   │ address         │   │ death_date  │   │publish_date │
│ created_at  │   │ role            │   │ cause       │   │ created_at  │
└─────────────┘   │ notes           │   │family_contact│   │ updated_at  │
                  │ created_at      │   │family_phone │   └─────────────┘
                  │ updated_at      │   │ created_at  │
                  └─────────────────┘   │ updated_at  │
                                        └─────────────┘
```

### 5.2 表结构详情

#### users — 用户表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 用户ID |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 登录用户名 |
| password | VARCHAR(255) | NOT NULL | bcrypt 哈希密码 |
| name | VARCHAR(100) | — | 用户显示名 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

#### contacts — 联系人表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 联系人ID |
| name | VARCHAR(100) | NOT NULL | 姓名 |
| phone | VARCHAR(20) | NOT NULL | 电话 |
| address | VARCHAR(255) | — | 地址 |
| role | VARCHAR(100) | — | 职务 |
| notes | TEXT | — | 备注 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

#### death_registry — 死亡登记表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 记录ID |
| name | VARCHAR(100) | NOT NULL | 逝者姓名 |
| id_number | VARCHAR(50) | — | 身份证号 |
| death_date | DATE | NOT NULL | 死亡日期 |
| cause | TEXT | — | 死亡原因 |
| family_contact | VARCHAR(100) | — | 家属联系人 |
| family_phone | VARCHAR(20) | — | 家属电话 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

#### events — 村务公告表

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PK, AUTO_INCREMENT | 公告ID |
| title | VARCHAR(200) | NOT NULL | 公告标题 |
| content | TEXT | NOT NULL | 公告内容 |
| publish_date | DATE | NOT NULL | 发布日期 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

### 5.3 初始数据

数据库初始化时自动插入默认管理员账户：

- 用户名：`admin`
- 密码：`admin123`（bcrypt 哈希存储）
- 显示名：系统管理员

---

## 六、安全机制

### 6.1 认证机制（Session-Based Authentication）

| 环节 | 实现方式 |
|------|----------|
| 认证方式 | PHP Session（服务端） + Cookie（客户端） |
| 登录 | `login.php` 校验用户名密码，成功后将 `user_id` 和 `username` 写入 `$_SESSION` |
| 登出 | `logout.php` 清空 Session、销毁 Cookie、`session_destroy()` |
| 鉴权 | `requireAuth()` 函数检查 `$_SESSION['user_id']` 是否存在，不存在返回 401 |
| 密码存储 | 使用 `password_hash()` / `password_verify()`，bcrypt 算法（cost=10） |

### 6.2 CSRF 防护

| 环节 | 实现方式 |
|------|----------|
| Token 生成 | `bin2hex(random_bytes(32))` 生成 64 位十六进制令牌，存储于 `$_SESSION['csrf_token']` |
| Token 传递 | 登录成功时在响应中返回；也可通过 `/csrf-token` 接口获取 |
| Token 提交 | 前端通过 `X-CSRF-Token` 请求头携带（备选：请求体 `csrf_token` 字段） |
| Token 校验 | `requireCSRF()` 对 POST/PUT/DELETE 请求校验，使用 `hash_equals()` 防时序攻击 |
| 前端集成 | Axios 请求拦截器自动在写操作请求中附加 CSRF Token 头 |

### 6.3 限流机制（Rate Limiting）

| 环节 | 实现方式 |
|------|----------|
| 存储方式 | 基于 Session 的内存存储（`$_SESSION['rate_limit']`） |
| 登录限流 | 同一 IP 60 秒内最多 5 次登录尝试 |
| 超限处理 | 返回 HTTP 429，提示剩余等待时间 |
| 重置机制 | 登录成功后调用 `resetRateLimit()` 清除该 IP 的限流记录 |
| 滑动窗口 | 清除过期记录，仅统计时间窗口内的尝试次数 |

### 6.4 SQL 注入防护

- 全部使用 **PDO 预处理语句**（Prepared Statements）
- 禁用模拟预处理（`EMULATE_PREPARES = false`），确保数据库层面参数化查询
- 无任何字符串拼接 SQL 的情况

### 6.5 CORS 配置

| 配置项 | 值 |
|--------|-----|
| Access-Control-Allow-Origin | 动态读取请求 Origin（默认 `http://localhost:3000`） |
| Access-Control-Allow-Methods | GET, POST, PUT, DELETE, OPTIONS |
| Access-Control-Allow-Headers | Content-Type, Authorization, X-CSRF-Token |
| Access-Control-Allow-Credentials | true（允许携带 Cookie） |
| 预检请求 | OPTIONS 请求直接返回 200 |

### 6.6 前端安全配合

- Axios 实例配置 `withCredentials: true`，确保跨域请求携带 Cookie
- 响应拦截器处理 401（未授权）、403（CSRF 失败）、429（限流）等安全相关状态码
- 401 时自动跳转登录页

---

## 七、前端架构

### 7.1 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.2 | UI 框架 |
| React Router DOM | 6.11 | 客户端路由 |
| Axios | 1.4 | HTTP 客户端 |
| Tailwind CSS | 3.3 | 原子化 CSS 框架 |
| React Scripts | 5.0 | CRA 构建工具链 |

### 7.2 路由设计

前端采用 React Router 6 的声明式路由，路由定义在 `App.js` 中：

| 路径 | 组件 | 说明 |
|------|------|------|
| `/` | `Dashboard` | 默认首页 |
| `/dashboard` | `Dashboard` | 仪表盘 |
| `/contacts` | `Contacts` | 联系人管理 |
| `/death-registry` | `DeathRegistry` | 死亡登记 |
| `/population` | `Population` | 人口统计 |
| `/events` | `Events` | 村务公告 |

### 7.3 认证状态管理

前端认证采用**组件内 State** 管理（无 Redux/Context）：

- `App.js` 维护 `isAuthenticated` 和 `user` 两个状态
- 未认证时渲染 `LoginPage`，认证后渲染主布局（导航栏 + 路由页面）
- 登录成功后，将用户信息和 CSRF Token 存入组件状态
- 各页面组件独立检测 401 响应，触发跳转登录页

### 7.4 HTTP 通信层

`api/axios.js` 封装了统一的 Axios 实例：

- **baseURL**：从环境变量 `REACT_APP_API_URL` 读取，默认 `http://localhost:8000/api`
- **请求拦截器**：自动在 POST/PUT/DELETE 请求头中附加 `X-CSRF-Token`
- **响应拦截器**：统一处理 CSRF 错误（403）和限流错误（429）
- **CSRF Token 管理**：模块级变量 `csrfToken`，通过 `setCSRFToken()` / `getCSRFToken()` 管理

### 7.5 公共组件

| 组件 | 文件 | 说明 |
|------|------|------|
| `ConfirmDialog` | `ConfirmDialog.js` | 确认弹窗，支持 danger/warning/info 三种类型，提供 `useConfirmDialog` Hook |
| `Toast` | `Toast.js` | 消息提示，支持 success/error/warning/info 四种类型，提供 `useToast` Hook |

### 7.6 页面组件模式

所有业务页面组件遵循统一模式：

1. `useEffect` 初始化时调用 API 加载数据
2. `loading` 状态控制加载动画
3. 列表页使用表格（Contacts/DeathRegistry）或卡片网格（Events）展示
4. 模态框（Modal）实现新增/编辑表单
5. 删除操作通过 `ConfirmDialog` 二次确认
6. 操作结果通过 `Toast` 反馈
7. 401 响应统一跳转登录页

---

## 八、部署架构

### 8.1 Docker Compose 编排

```
┌──────────────────────────────────────────────────────┐
│                  Docker Network                       │
│                  (village_network)                    │
│                                                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │  frontend   │  │  backend    │  │     db      │  │
│  │  :3000      │──│  :8000→80   │──│  MySQL:3306 │  │
│  │  React SPA  │  │  PHP+Apache │  │  MySQL 8.0  │  │
│  │  serve 静态  │  │             │  │             │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  │
│                                                       │
└──────────────────────────────────────────────────────┘
```

### 8.2 容器配置

| 服务 | 镜像 | 端口映射 | 依赖 | 健康检查 |
|------|------|----------|------|----------|
| frontend | Node 18 Alpine 构建 | 3000:3000 | backend (healthy) | — |
| backend | PHP 8.2 Apache | 8000:80 | db (healthy) | `php -r "file_get_contents('http://localhost/api/health');"` |
| db | MySQL 8.0 | — | — | `mysqladmin ping` |

### 8.3 数据持久化

- MySQL 数据通过 Docker Volume `mysql_data` 持久化
- 数据库初始化脚本 `init.sql` 挂载到 `/docker-entrypoint-initdb.d/`，首次启动自动执行

### 8.4 环境变量

| 变量 | 位置 | 值 |
|------|------|-----|
| `REACT_APP_API_URL` | frontend | `http://localhost:8000/api` |
| `DB_HOST` | backend | `db` |
| `DB_NAME` | backend | `village_db` |
| `DB_USER` | backend | `village_user` |
| `DB_PASS` | backend | `village_password` |
| `MYSQL_ROOT_PASSWORD` | db | `root_password` |
| `MYSQL_DATABASE` | db | `village_db` |
| `MYSQL_USER` | db | `village_user` |
| `MYSQL_PASSWORD` | db | `village_password` |

---

## 九、API 接口清单

### 9.1 公开接口（无需认证）

| 方法 | 路径 | 说明 | 限流 |
|------|------|------|------|
| GET | `/api/health` | 健康检查 | 无 |
| POST | `/api/login` | 用户登录 | 5次/60秒/IP |

### 9.2 认证接口（需登录）

| 方法 | 路径 | 说明 | CSRF |
|------|------|------|------|
| POST | `/api/logout` | 用户登出 | 否 |
| GET | `/api/csrf-token` | 获取 CSRF Token | — |
| GET | `/api/stats` | 统计概览数据 | — |
| GET | `/api/population` | 人口统计数据 | — |

### 9.3 CRUD 接口（需登录 + CSRF）

| 方法 | 路径 | 说明 | 必填字段 |
|------|------|------|----------|
| GET | `/api/contacts` | 获取联系人列表 | — |
| POST | `/api/contacts` | 新增联系人 | name, phone |
| PUT | `/api/contacts?id={id}` | 更新联系人 | name, phone |
| DELETE | `/api/contacts?id={id}` | 删除联系人 | id (query) |
| GET | `/api/deaths` | 获取死亡登记列表 | — |
| POST | `/api/deaths` | 新增死亡登记 | name, death_date |
| PUT | `/api/deaths?id={id}` | 更新死亡登记 | name, death_date |
| DELETE | `/api/deaths?id={id}` | 删除死亡登记 | id (query) |
| GET | `/api/events` | 获取公告列表 | — |
| POST | `/api/events` | 新增公告 | title, content, publish_date |
| PUT | `/api/events?id={id}` | 更新公告 | title, content, publish_date |
| DELETE | `/api/events?id={id}` | 删除公告 | id (query) |

---

## 十、架构特点与注意事项

### 10.1 架构特点

1. **轻量级后端**：无 PHP 框架依赖，纯原生 PHP 实现，代码简洁直观
2. **前后端完全分离**：前端 SPA 通过 Axios 调用后端 RESTful API
3. **容器化部署**：Docker Compose 一键启动，服务间通过内部网络通信
4. **统一响应格式**：所有 API 返回 `{success, data, message}` 标准结构
5. **安全层次分明**：认证 → CSRF → 限流 → 预处理语句，多层防护

### 10.2 注意事项

1. **人口统计数据为硬编码**：`population.php` 和 `stats.php` 中的人口数据为固定值（1500），未从数据库动态计算
2. **限流基于 Session**：限流数据存储在 `$_SESSION` 中，同一浏览器不同标签页共享限流状态，但不同浏览器/无 Cookie 场景下限流失效
3. **CORS 动态 Origin**：`Access-Control-Allow-Origin` 直接回显请求 Origin，在生产环境中应配置白名单
4. **无角色权限控制**：系统仅做登录认证，无 RBAC 权限模型，所有登录用户拥有相同操作权限
5. **前端无全局状态管理**：认证状态仅在 `App.js` 组件内管理，未使用 Context 或状态管理库，页面刷新后认证状态丢失
6. **PUT/DELETE 的 ID 传递**：通过 Query String `?id=` 传递，而非 RESTful 风格的路径参数
