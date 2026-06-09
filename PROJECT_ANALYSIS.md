# 村级管理系统（Village Management System）项目分析文档

> 基于代码阅读（前端 React + 后端 PHP + MySQL）整理的全栈项目说明文档。

---

## 一、项目总览

### 1.1 项目定位
一个面向村级行政事务的轻量级全栈管理系统，提供登录认证、联系人管理、死亡人口登记、人口统计、村务公告等功能。

### 1.2 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 18、React Router v6、Axios、TailwindCSS |
| 后端 | PHP 8.2 + Apache（mod_rewrite）、PDO MySQL |
| 数据库 | MySQL 8.0（utf8mb4） |
| 容器化 | Docker + Docker Compose |

### 1.3 服务拓扑（[docker-compose.yml](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/docker-compose.yml)）

```
┌────────────┐ HTTP:3000  ┌────────────┐ HTTP:80→8000  ┌────────────┐
│  frontend  │──────────▶│  backend   │──────────────▶│    db      │
│ React+serve│  跨域+    │ PHP+Apache │  PDO 3306     │ MySQL 8.0  │
└────────────┘  Cookie   └────────────┘               └────────────┘
                       (village_network 桥接网络)
```

- 前端容器：`village_frontend`，由 `serve` 提供构建产物（[Dockerfile](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/Dockerfile)）。
- 后端容器：`village_backend`，PHP 8.2 + Apache，启用 `mod_rewrite`（[Dockerfile](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/Dockerfile)）。
- 数据库容器：`village_db`，挂载 `init.sql` 自动初始化，数据卷 `mysql_data` 持久化。
- 健康检查：`backend` 通过 `/api/health` 检查；`db` 通过 `mysqladmin ping` 检查。

---

## 二、系统功能

| 模块 | 路由 | 组件 | 说明 |
|---|---|---|---|
| 登录 | （未登录时） | [LoginPage.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/LoginPage.js) | 用户名/密码登录，错误提示 |
| 系统概览 | `/`、`/dashboard` | [Dashboard.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/Dashboard.js) | 联系人/死亡/人口/公告数量统计卡 |
| 联系人管理 | `/contacts` | [Contacts.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/Contacts.js) | CRUD：姓名、电话、地址、职务、备注 |
| 死亡登记 | `/death-registry` | [DeathRegistry.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/DeathRegistry.js) | CRUD：姓名、身份证、死亡日期、死因、家属联系 |
| 人口统计 | `/population` | [Population.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/Population.js) | 性别/年龄段统计（当前为模拟数据） |
| 村务公告 | `/events` | [Events.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/Events.js) | CRUD：标题、内容、发布日期 |
| 通用 UI | — | [Toast.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/Toast.js)、[ConfirmDialog.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/ConfirmDialog.js) | 现代化提示与确认弹窗 |

测试账号：`admin / admin123`（密码使用 bcrypt 存储）。

---

## 三、后端架构与 API 处理机制

### 3.1 入口与路由
- URL 重写：[.htaccess](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/.htaccess) 把不存在的物理文件转发到 `index.php`。
- 路由分发：[index.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/index.php) 解析 `REQUEST_URI`，去掉 `/api` 前缀后用关联数组映射到对应文件。

```
路径映射表（截选）：
  /health      → api/health.php
  /login       → api/login.php
  /csrf-token  → api/csrf-token.php
  /stats       → api/stats.php
  /contacts    → api/contacts.php
  /deaths      → api/deaths.php
  /population  → api/population.php
  /events      → api/events.php
```

未匹配的路径返回 `404 {success:false, message:"Endpoint not found"}`。

### 3.2 公共配置层 [config.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/api/config.php)

每个 API 文件首行 `require_once 'config.php';`，统一完成：

1. **会话启动**：`session_start()` 启用基于 PHP Session 的认证。
2. **环境变量读取**：DB 连接信息支持 `DB_HOST/DB_NAME/DB_USER/DB_PASS` 环境变量覆盖。
3. **CORS 头**：基于请求 `Origin` 动态回写，开启 `Access-Control-Allow-Credentials: true`，允许 `X-CSRF-Token` 等头。
4. **预检处理**：`OPTIONS` 方法直接 200 返回。
5. **辅助函数**：
   - `jsonResponse(success, data, message, statusCode)`：统一 JSON 响应（`JSON_UNESCAPED_UNICODE`）。
   - `requireAuth()`：检查 `$_SESSION['user_id']`，未登录返回 401。
   - `getCurrentUser()`：取当前会话用户。
   - `getDB()`：返回 PDO 实例，开启异常模式、关闭模拟预处理（`ATTR_EMULATE_PREPARES=false`）。
   - `getInput()`：先读 JSON Body，回退到 `$_POST`。
6. **CSRF 工具**：`generateCSRFToken / getCSRFToken / validateCSRFToken / requireCSRF`。
7. **限流工具**：`checkRateLimit / resetRateLimit`。

### 3.3 API 端点说明

| 端点 | 方法 | 鉴权 | CSRF | 说明 |
|---|---|---|---|---|
| `/api/health` | GET | 否 | 否 | 数据库联通检查 |
| `/api/login` | POST | 否 | 否 | 登录、签发 CSRF token、写入 session |
| `/api/logout` | POST | — | — | 清空会话（实现上未强制 `requireAuth`） |
| `/api/csrf-token` | GET | 是 | 否 | 取/生成会话 CSRF token |
| `/api/stats` | GET | 是 | — | 统计联系人、死亡、公告数量 |
| `/api/contacts` | GET/POST/PUT/DELETE | 是 | POST/PUT/DELETE | 联系人 CRUD |
| `/api/deaths` | GET/POST/PUT/DELETE | 是 | POST/PUT/DELETE | 死亡登记 CRUD |
| `/api/events` | GET/POST/PUT/DELETE | 是 | POST/PUT/DELETE | 公告 CRUD |
| `/api/population` | GET | 是 | — | 模拟人口统计（硬编码） |

### 3.4 典型请求处理流程（以 `POST /api/contacts` 为例）

1. Apache 命中 `.htaccess`，转交 `index.php`。
2. `index.php` 路由到 [contacts.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/api/contacts.php)。
3. `require_once 'config.php'` → `session_start()`、CORS 头。
4. `requireAuth()` 校验登录态。
5. `requireCSRF()` 从 `X-CSRF-Token` 头或 body `csrf_token` 字段取值，与 session 比较（`hash_equals`）。
6. `getInput()` 解析 JSON body，校验 `name/phone` 必填。
7. 通过 PDO 预处理 `INSERT` 写库。
8. `jsonResponse(true, {id}, 'Contact created successfully')`。

### 3.5 登录流程（[login.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/api/login.php)）

1. 仅允许 POST，否则错误返回。
2. 调用 `checkRateLimit('login_<ip>', 5, 60)`：单 IP 60 秒内最多 5 次尝试，超出返回 `429`。
3. PDO 预处理查询用户，`password_verify()` 比对 bcrypt 哈希。
4. 成功后写 `$_SESSION['user_id']`、`$_SESSION['username']`，调用 `generateCSRFToken()` 生成并随响应返回 CSRF token。
5. 调用 `resetRateLimit()` 清空当前 IP 计数。
6. 失败返回 `401`。

---

## 四、数据库设计（[init.sql](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/init.sql)）

字符集：`utf8mb4 / utf8mb4_unicode_ci`（仅 `users` 显式声明，其它表默认）。

### 4.1 `users` —— 系统用户

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT, PK, AI | 主键 |
| username | VARCHAR(50), UNIQUE, NOT NULL | 登录用户名 |
| password | VARCHAR(255), NOT NULL | bcrypt 哈希 |
| name | VARCHAR(100) | 显示名 |
| created_at | TIMESTAMP | 默认当前时间 |

初始化插入管理员：`admin / admin123`（hash：`$2y$10$...`）。

### 4.2 `contacts` —— 联系人

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT, PK, AI | |
| name | VARCHAR(100), NOT NULL | 姓名 |
| phone | VARCHAR(20), NOT NULL | 电话 |
| address | VARCHAR(255) | 地址 |
| role | VARCHAR(100) | 职务 |
| notes | TEXT | 备注 |
| created_at / updated_at | TIMESTAMP | 自动维护 |

### 4.3 `death_registry` —— 死亡登记

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT, PK, AI | |
| name | VARCHAR(100), NOT NULL | 姓名 |
| id_number | VARCHAR(50) | 身份证号 |
| death_date | DATE, NOT NULL | 死亡日期 |
| cause | TEXT | 死因 |
| family_contact | VARCHAR(100) | 家属姓名 |
| family_phone | VARCHAR(20) | 家属电话 |
| created_at / updated_at | TIMESTAMP | 自动维护 |

### 4.4 `events` —— 公告

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INT, PK, AI | |
| title | VARCHAR(200), NOT NULL | 标题 |
| content | TEXT, NOT NULL | 正文 |
| publish_date | DATE, NOT NULL | 发布日期 |
| created_at / updated_at | TIMESTAMP | 自动维护 |

> 注：`population` 端点未对应实表，数据为后端硬编码（模拟）。

---

## 五、安全机制

代码层面已实现的安全控制（以 [config.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/api/config.php) 为核心）：

### 5.1 认证（Session）
- 登录成功后写入 `$_SESSION['user_id']`，所有业务接口调用 `requireAuth()` 验证；未登录返回 `401`。
- 浏览器侧 Axios 配置 `withCredentials: true`（[axios.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/api/axios.js)），自动携带 `PHPSESSID` Cookie。
- 登出（[logout.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/api/logout.php)）：清空 `$_SESSION`、过期 session cookie、`session_destroy()`。

### 5.2 CSRF 防护
- 32 字节随机 token：`bin2hex(random_bytes(32))`。
- token 存于 `$_SESSION['csrf_token']`，登录响应附带返回前端缓存。
- 所有 `POST/PUT/DELETE` 强制经 `requireCSRF()` 校验：
  - 优先读取请求头 `X-CSRF-Token`，回退 body 字段 `csrf_token`。
  - 比对使用 `hash_equals`（恒定时间比较，防时序攻击）。
  - 失败返回 `403`。
- 前端通过 axios 请求拦截器自动注入 `X-CSRF-Token` 头（[axios.js#L26-37](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/api/axios.js#L26-L37)）。

### 5.3 限流（Rate Limiting）
- 基于 Session 存储的滑动窗口实现：`$_SESSION['rate_limit'][key]`。
- 登录接口：单 IP `5 次 / 60 秒`，超出则在窗口内拉黑，返回 `429` 并提示剩余秒数。
- 登录成功后 `resetRateLimit()` 清空计数。
- 局限：基于 Session 存储，匿名访问者每次新 session 会得到独立计数（仅在共享 session id 时生效）；因此对暴力破解的防护强度有限。

### 5.4 SQL 注入防护
- 全部使用 PDO 预处理：`prepare(...)` + `execute([...])`。
- `PDO::ATTR_EMULATE_PREPARES = false` 强制使用真实预处理语句，进一步降低注入风险。

### 5.5 密码安全
- 注册/初始化用户时使用 bcrypt（`$2y$10$`）哈希存储；登录使用 `password_verify()` 比对。

### 5.6 CORS
- 动态回写请求 `Origin`，并启用 `Access-Control-Allow-Credentials: true`。
- 允许方法：`GET, POST, PUT, DELETE, OPTIONS`；允许头：`Content-Type, Authorization, X-CSRF-Token`。
- 注意：以请求 Origin 为白名单等价于"允许任意来源 + 携带凭证"，从安全角度建议改为受信来源白名单（如仅 `http://localhost:3000`）。

### 5.7 错误处理
- 数据库错误捕获后统一返回友好消息；登录失败统一返回"Invalid username or password"，避免泄露用户存在性。
- 但 `getDB()` 在连接失败时把 `PDOException::getMessage()` 直接返回，包含数据库主机/驱动信息，生产环境应屏蔽。

### 5.8 已知改进点（基于代码观察）
- `logout.php` 未调用 `requireAuth()`（功能上无副作用，但可加严）。
- `population.php`、`stats.php` 中 `population` 数值是硬编码模拟，无对应表。
- CORS 应使用固定白名单而非反射 Origin。
- Session Cookie 未显式设置 `HttpOnly/Secure/SameSite`（当前依赖 PHP 默认配置）。
- 限流键基于 IP + Session，跨容器/反向代理时可能不准确。

---

## 六、前端架构

### 6.1 入口与路由
- [index.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/index.js)：`BrowserRouter` 包裹 `<App/>`。
- [App.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/App.js)：
  - 顶层维护 `isAuthenticated / user` 状态；未登录渲染 `<LoginPage>`，登录后渲染带导航的主布局。
  - 登录成功回调把 CSRF token 写入 axios 模块（`setCSRFToken`）。
  - 登出调用 `/logout.php` 后清空状态与 token。
  - 路由：`/`、`/dashboard`、`/contacts`、`/death-registry`、`/population`、`/events`。

### 6.2 网络层 [axios.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/api/axios.js)
- `baseURL = REACT_APP_API_URL || http://localhost:8000/api`（环境变量在 [docker-compose.yml](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/docker-compose.yml) 注入）。
- `withCredentials: true` 携带 cookie。
- 请求拦截器：对 `post/put/delete` 自动加 `X-CSRF-Token` 头。
- 响应拦截器：识别 403（CSRF 错误）和 429（限流），打印 console。

### 6.3 业务组件特征
所有 CRUD 类页面（Contacts/DeathRegistry/Events）模式一致：
1. `useEffect` 调用 `fetchXxx`，401 时 `navigate('/')` 退出。
2. 表单状态用 `useState` 管理，提交时根据 `editingXxx` 选择 `POST` 或 `PUT?id=`。
3. 删除前用 `useConfirmDialog` 弹现代化确认框。
4. 操作完成后 `useToast` 弹提示。
5. UI 全部使用 Tailwind 实现卡片/表格/Modal。

注意：组件中 API 路径带 `.php` 后缀（如 `/contacts.php`），与 [index.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/backend/src/index.php) 中的 `/contacts`（无后缀）映射不同——实际依赖 Apache 把请求转给 `index.php` 后通过 `$path` 匹配；后端路由表无 `/contacts.php` 键，所以这些请求会落入 404 分支。**这是一个潜在的路由不一致点，需要核对实际运行时是否生效**（例如 Apache 是否对 `.php` 路径有特殊处理，或 `$path` 处理后为 `/contacts.php`）。建议把前端请求改为 `/contacts` 等以与后端路由表一致。

> 例外：[App.js#L29](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/App.js#L29) 与 [LoginPage.js#L16](file:///Users/tog/Desktop/code/gsb/B-842/B-842_summer/frontend/src/components/LoginPage.js#L16) 使用了无 `.php` 的 `/login`、`/logout.php` 混合，存在写法不统一。

---

## 七、运行与端口

| 服务 | 容器内端口 | 宿主机端口 | 入口 |
|---|---|---|---|
| frontend | 3000 | 3000 | http://localhost:3000 |
| backend | 80 | 8000 | http://localhost:8000/api |
| db | 3306 | 不暴露 | 仅容器网络内访问 |

启动：

```bash
docker compose up --build
```

健康检查：`curl http://localhost:8000/api/health`。

---

## 八、总结

- **架构**：典型三层（React SPA → PHP RESTful → MySQL），通过 Docker Compose 一键编排。
- **API 风格**：基于资源 + HTTP 方法的 RESTful CRUD，统一 JSON 响应壳 `{success,data,message}`。
- **认证模型**：Session Cookie + 服务端 CSRF token + 登录限流。
- **数据模型**：4 张业务表（users/contacts/death_registry/events），简单直接。
- **安全亮点**：PDO 预处理、bcrypt、CSRF 双源校验、`hash_equals` 恒定时间比较、登录限流。
- **可改进项**：CORS 白名单、Cookie 安全属性、Session 限流换持久化、统一前后端 API 路径（去 `.php`）、`population` 接入真实数据。
