# 村级管理系统 - 项目架构与代码分析报告

## 一、项目概述

### 1.1 项目简介
这是一个基于前后端分离架构的**村级管理系统**，提供村级日常事务管理功能，包括联系人管理、死亡人口登记、人口统计、村务公告等核心功能。

### 1.2 技术栈
| 层级 | 技术选型 | 版本 |
|------|---------|------|
| **前端** | React + React Router + Axios + TailwindCSS | React 18.2, React Router 6.11 |
| **后端** | PHP + Apache | PHP 8.2 |
| **数据库** | MySQL | 8.0 |
| **容器化** | Docker + Docker Compose | - |

---

## 二、项目架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                     Docker Network                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Frontend   │  │   Backend    │  │   Database   │     │
│  │  (React)     │◄─►│  (PHP/Apache)│◄─►│   (MySQL)    │     │
│  │  Port:3000   │  │  Port:8000   │  │  Internal    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 目录结构
```
.
├── docker-compose.yml          # Docker容器编排配置
├── backend/
│   ├── Dockerfile              # PHP后端镜像构建
│   ├── init.sql                # 数据库初始化脚本
│   └── src/
│       ├── index.php           # API路由入口
│       ├── .htaccess           # Apache URL重写规则
│       └── api/                # API端点目录
│           ├── config.php      # 公共配置/安全机制
│           ├── health.php      # 健康检查
│           ├── login.php       # 登录接口
│           ├── logout.php      # 登出接口
│           ├── csrf-token.php  # CSRF Token获取
│           ├── stats.php       # 统计数据
│           ├── contacts.php    # 联系人CRUD
│           ├── deaths.php      # 死亡登记CRUD
│           ├── population.php  # 人口统计
│           └── events.php      # 公告CRUD
└── frontend/
    ├── Dockerfile              # React前端镜像构建
    ├── package.json            # 前端依赖配置
    ├── tailwind.config.js      # TailwindCSS配置
    └── src/
        ├── index.js            # 应用入口
        ├── App.js              # 主应用组件/路由配置
        ├── api/
        │   └── axios.js        # Axios实例/拦截器配置
        └── components/         # 业务组件目录
            ├── LoginPage.js
            ├── Dashboard.js
            ├── Contacts.js
            ├── DeathRegistry.js
            ├── Population.js
            ├── Events.js
            ├── Toast.js        # Toast通知组件
            └── ConfirmDialog.js # 确认弹窗组件
```

---

## 三、后端架构详解

### 3.1 入口与路由机制

**核心文件**：[backend/src/index.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/index.php)

后端采用**简单路由映射**机制，通过 `index.php` 作为单一入口点：

```php
// 路由映射表
$routes = [
    '/health'      => 'api/health.php',
    '/login'       => 'api/login.php',
    '/csrf-token'  => 'api/csrf-token.php',
    '/stats'       => 'api/stats.php',
    '/contacts'    => 'api/contacts.php',
    '/deaths'      => 'api/deaths.php',
    '/population'  => 'api/population.php',
    '/events'      => 'api/events.php',
];
```

**URL重写**：通过 [backend/src/.htaccess](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/.htaccess) 实现Apache的URL重写，将所有非文件/目录请求转发到 `index.php`。

### 3.2 API响应格式

所有API统一返回JSON格式：
```json
{
  "success": true/false,
  "data": {...} | [...],
  "message": "操作消息"
}
```

响应辅助函数定义在 [config.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/config.php#L25-L34)：
```php
function jsonResponse($success, $data = null, $message = '', $statusCode = 200)
```

### 3.3 数据库设计

**初始化脚本**：[backend/init.sql](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/init.sql)

数据库包含4张核心表：

#### 3.3.1 users 表 - 用户表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK, AUTO_INCREMENT) | 用户ID |
| username | VARCHAR(50) UNIQUE | 用户名 |
| password | VARCHAR(255) | bcrypt加密密码 |
| name | VARCHAR(100) | 用户姓名 |
| created_at | TIMESTAMP | 创建时间 |

#### 3.3.2 contacts 表 - 村级联系人表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK, AUTO_INCREMENT) | 联系人ID |
| name | VARCHAR(100) NOT NULL | 姓名 |
| phone | VARCHAR(20) NOT NULL | 电话 |
| address | VARCHAR(255) | 地址 |
| role | VARCHAR(100) | 职务 |
| notes | TEXT | 备注 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

#### 3.3.3 death_registry 表 - 死亡人口登记表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK, AUTO_INCREMENT) | 记录ID |
| name | VARCHAR(100) NOT NULL | 逝者姓名 |
| id_number | VARCHAR(50) | 身份证号 |
| death_date | DATE NOT NULL | 死亡日期 |
| cause | TEXT | 死亡原因 |
| family_contact | VARCHAR(100) | 家属联系人 |
| family_phone | VARCHAR(20) | 家属电话 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

#### 3.3.4 events 表 - 村务公告表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK, AUTO_INCREMENT) | 公告ID |
| title | VARCHAR(200) NOT NULL | 公告标题 |
| content | TEXT NOT NULL | 公告内容 |
| publish_date | DATE NOT NULL | 发布日期 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### 3.4 数据库连接

**核心代码**：[config.php getDB()函数](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/config.php#L56-L68)

使用PDO进行数据库连接，关键配置：
- 设置 `PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION` 启用异常模式
- 设置 `PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC` 默认关联数组
- 设置 `PDO::ATTR_EMULATE_PREPARES => false` 禁用模拟预处理，防止SQL注入
- 数据库配置通过环境变量注入

### 3.5 RESTful API端点列表

| 端点 | 方法 | 功能 | 认证 | CSRF |
|------|------|------|------|------|
| `/api/health` | GET | 健康检查 | ❌ | ❌ |
| `/api/login` | POST | 用户登录 | ❌ | ❌ |
| `/api/logout` | POST | 用户登出 | ✅ | ✅ |
| `/api/csrf-token` | GET | 获取CSRF Token | ✅ | ❌ |
| `/api/stats` | GET | 系统统计数据 | ✅ | ❌ |
| `/api/contacts` | GET | 获取联系人列表 | ✅ | ❌ |
| `/api/contacts` | POST | 创建联系人 | ✅ | ✅ |
| `/api/contacts?id=` | PUT | 更新联系人 | ✅ | ✅ |
| `/api/contacts?id=` | DELETE | 删除联系人 | ✅ | ✅ |
| `/api/deaths` | GET | 获取死亡登记列表 | ✅ | ❌ |
| `/api/deaths` | POST | 创建死亡登记 | ✅ | ✅ |
| `/api/deaths?id=` | PUT | 更新死亡登记 | ✅ | ✅ |
| `/api/deaths?id=` | DELETE | 删除死亡登记 | ✅ | ✅ |
| `/api/population` | GET | 人口统计数据 | ✅ | ❌ |
| `/api/events` | GET | 获取公告列表 | ✅ | ❌ |
| `/api/events` | POST | 创建公告 | ✅ | ✅ |
| `/api/events?id=` | PUT | 更新公告 | ✅ | ✅ |
| `/api/events?id=` | DELETE | 删除公告 | ✅ | ✅ |

---

## 四、安全机制详解

**核心文件**：[backend/src/api/config.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/config.php)

系统实现了多层安全防护机制：

### 4.1 Session认证机制

**实现位置**：[config.php requireAuth()](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/config.php#L38-L42)

```php
function requireAuth() {
    if (!isset($_SESSION['user_id'])) {
        jsonResponse(false, null, 'Unauthorized - Please login first', 401);
    }
}
```

- 通过PHP Session存储登录状态
- 登录成功后将 `user_id` 和 `username` 存入Session
- 除登录和健康检查外，所有业务接口都调用 `requireAuth()` 进行认证

### 4.2 CSRF Token防护

**实现位置**：[config.php CSRF相关函数](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/config.php#L79-L125)

**Token生成**：
```php
function generateCSRFToken() {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}
```

**Token验证**：
```php
function validateCSRFToken($token) {
    return hash_equals($_SESSION['csrf_token'], $token);
}
```

**安全特点**：
- 使用 `random_bytes(32)` 生成加密安全的随机Token
- 使用 `hash_equals()` 进行时序攻击安全的字符串比较
- 仅对 POST/PUT/DELETE 等状态改变请求验证
- Token可从 HTTP Header `X-CSRF-Token` 或请求体中获取
- 登录成功后自动生成并返回CSRF Token给前端

### 4.3 Rate Limiting（限流）

**实现位置**：[config.php 限流函数](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/config.php#L127-L176)

针对登录接口的暴力破解防护：
- 限制策略：**5次/60秒**（基于IP地址）
- 超过限制后返回HTTP 429状态码
- 使用Session存储限流数据
- 登录成功后调用 `resetRateLimit()` 重置计数
- 时间窗口内自动清理过期的尝试记录

### 4.4 SQL注入防护

**实现方式**：
1. 使用PDO预处理语句（Prepared Statements）
2. 禁用PDO模拟预处理 (`ATTR_EMULATE_PREPARES => false`)
3. 所有数据库操作使用参数绑定，不直接拼接SQL

示例代码（contacts.php）：
```php
$stmt = $db->prepare("INSERT INTO contacts (name, phone, address, role, notes) VALUES (?, ?, ?, ?, ?)");
$stmt->execute([
    $input['name'],
    $input['phone'],
    $input['address'] ?? '',
    $input['role'] ?? '',
    $input['notes'] ?? ''
]);
```

### 4.5 密码加密

**实现位置**：[login.php](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/login.php#L23)

使用PHP内置的 `password_hash()` 和 `password_verify()` 函数，采用bcrypt算法：
- 默认bcrypt cost因子为10
- 自动加盐
- 验证时使用 `password_verify()` 进行安全比对

初始化的默认管理员密码哈希在 [init.sql](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/init.sql#L46-L47) 中。

### 4.6 CORS跨域配置

**实现位置**：[config.php CORS headers](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/backend/src/api/config.php#L12-L22)

```php
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : 'http://localhost:3000';
header("Access-Control-Allow-Origin: $origin");
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token');
```

- 支持携带凭证（cookies）的跨域请求
- 动态处理Origin头
- 处理OPTIONS预检请求

---

## 五、前端架构详解

### 5.1 应用入口与路由

**入口文件**：[frontend/src/index.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/frontend/src/index.js)

使用 `BrowserRouter` 包裹整个应用。

**主组件**：[frontend/src/App.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/frontend/src/App.js)

路由配置：
| 路径 | 组件 | 功能 |
|------|------|------|
| `/` | Dashboard | 首页/仪表盘（重定向） |
| `/dashboard` | Dashboard | 系统概览/仪表盘 |
| `/contacts` | Contacts | 联系人管理 |
| `/death-registry` | DeathRegistry | 死亡人口登记 |
| `/population` | Population | 人口统计 |
| `/events` | Events | 村务公告 |

**认证流程**：
1. 未登录状态显示 `LoginPage`
2. 登录成功后设置 `isAuthenticated = true`
3. 登录响应中的 `csrf_token` 通过 `setCSRFToken()` 保存
4. 登出时清除认证状态和CSRF Token

### 5.2 Axios配置与拦截器

**核心文件**：[frontend/src/api/axios.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/frontend/src/api/axios.js)

**关键配置**：
```javascript
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  withCredentials: true,  // 关键：携带Session Cookie
  headers: { 'Content-Type': 'application/json' },
});
```

**请求拦截器**：自动为 POST/PUT/DELETE 请求添加 CSRF Token头
```javascript
if (['post', 'put', 'delete'].includes(config.method) && csrfToken) {
  config.headers['X-CSRF-Token'] = csrfToken;
}
```

**响应拦截器**：统一处理错误状态码
- 403：CSRF Token验证失败
- 429：请求频率超限

### 5.3 状态管理方式

前端采用**React Hooks（useState）**进行组件级状态管理，未使用Redux等全局状态管理库，因为：
- 应用规模较小，组件状态相对独立
- 认证状态提升到App组件顶层管理
- 数据通过API按需获取，无需复杂缓存

### 5.4 自定义组件

#### 5.4.1 Toast通知组件

**文件**：[frontend/src/components/Toast.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/frontend/src/components/Toast.js)

提供四种类型的消息提示：success、error、warning、info

**自定义Hook** `useToast()`：
```javascript
const toast = useToast();
toast.success('操作成功');
toast.error('操作失败');
```

特点：
- 支持自动消失（默认3秒）
- 支持手动关闭
- 滑入/滑出动画效果
- 支持多个Toast堆叠显示

#### 5.4.2 ConfirmDialog确认弹窗

**文件**：[frontend/src/components/ConfirmDialog.js](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/frontend/src/components/ConfirmDialog.js)

提供Promise式API的确认对话框：
```javascript
const { showConfirm, ConfirmDialog } = useConfirmDialog();
const confirmed = await showConfirm({
  title: '删除确认',
  message: '确定要删除吗？',
  type: 'danger'
});
```

支持三种类型：danger/warning/info，配有对应图标和按钮颜色。

### 5.5 业务组件说明

| 组件 | 功能 | CRUD操作 |
|------|------|---------|
| LoginPage | 登录页面 | - |
| Dashboard | 仪表盘/首页 | 统计数据展示、快捷导航 |
| Contacts | 联系人管理 | 列表/新增/编辑/删除 |
| DeathRegistry | 死亡登记 | 列表/新增/编辑/删除 |
| Population | 人口统计 | 数据展示（模拟数据） |
| Events | 村务公告 | 列表/新增/编辑/删除 |

所有业务组件统一模式：
1. `useEffect` 中加载数据
2. Modal弹窗用于新增/编辑表单
3. 删除前使用 ConfirmDialog 确认
4. 操作结果使用 Toast 提示
5. 401错误自动跳转登录页

---

## 六、Docker部署架构

**配置文件**：[docker-compose.yml](file:///Users/tog/Desktop/code/gsb/B-842/B-842_autumn/docker-compose.yml)

### 6.1 服务定义

| 服务名 | 镜像基础 | 端口映射 | 依赖 | 健康检查 |
|--------|---------|---------|------|---------|
| frontend | Node.js/React | 3000:3000 | backend (healthy) | - |
| backend | PHP 8.2 + Apache | 8000:80 | db (healthy) | ✅ |
| db | MySQL 8.0 | 仅内部 | - | ✅ |

### 6.2 网络与数据持久化
- 三个服务连接到自定义bridge网络 `village_network`
- MySQL数据通过Docker Volume `mysql_data` 持久化
- 数据库初始化脚本 `init.sql` 通过volume挂载到 `/docker-entrypoint-initdb.d/`

### 6.3 环境变量

后端数据库配置通过环境变量注入：
- `DB_HOST=db`
- `DB_NAME=village_db`
- `DB_USER=village_user`
- `DB_PASS=village_password`

前端API URL：
- `REACT_APP_API_URL=http://localhost:8000/api`

---

## 七、系统功能清单

### 7.1 已实现功能

#### F1: 村级联系人管理
- ✅ 联系人列表查看（按创建时间倒序）
- ✅ 添加新联系人（姓名、电话必填；地址、职务、备注选填）
- ✅ 编辑联系人信息
- ✅ 删除联系人（带确认弹窗）

#### F2: 死亡人口登记
- ✅ 死亡登记列表查看（按死亡日期倒序）
- ✅ 新增死亡登记（姓名、身份证号、死亡日期必填；死因、家属信息选填）
- ✅ 编辑死亡登记信息
- ✅ 删除死亡记录（带确认弹窗）

#### F3: 后台管理功能
- ✅ 管理员登录认证
- ✅ 退出登录
- ✅ 数据管理面板
- ✅ 系统概览统计（联系人、死亡登记、人口、公告数量）

#### F4: 其他村级功能
- ✅ 人口统计卡片展示（总人口、男女、各年龄段）
- ✅ 村务公告发布与管理
- ✅ 卡片式公告列表
- ✅ 现代化UI组件（Toast通知、确认弹窗）

---

## 八、代码设计亮点

### 8.1 后端设计
1. **统一入口**：单一 `index.php` 路由入口，便于维护
2. **配置集中**：安全函数、数据库连接、响应辅助统一在 `config.php`
3. **安全多层防护**：Session + CSRF + Rate Limiting + PDO预处理
4. **错误统一处理**：jsonResponse 统一响应格式
5. **代码复用**：所有CRUD接口结构一致，模式统一

### 8.2 前端设计
1. **组件化**：自定义Toast和ConfirmDialog可复用组件
2. **Hook封装**：useToast和useConfirmDialog提供优雅API
3. **拦截器统一处理**：Axios拦截器自动处理CSRF和错误
4. **用户体验**：Loading状态、操作反馈、确认弹窗完善
5. **响应式设计**：TailwindCSS实现移动端适配
6. **动画效果**：卡片hover缩放、Toast滑入滑出、Dialog渐显

---

## 九、潜在改进空间

### 9.1 后端可改进
1. **人口数据**：目前 `population.php` 和 `stats.php` 返回硬编码模拟数据，可对接真实人口表
2. **路由层**：目前是简单数组映射，可引入更优雅的路由库支持RESTful参数解析
3. **输入验证**：可以增加更完善的输入数据验证和过滤
4. **日志系统**：缺少操作日志和错误日志记录
5. **登出CSRF**：logout接口也要求CSRF，但实际场景可考虑豁免或特殊处理
6. **限流存储**：目前限流存在Session中，重启后丢失，可考虑Redis或文件缓存

### 9.2 前端可改进
1. **状态持久化**：刷新页面会丢失登录状态，可结合后端Session检查自动恢复
2. **表单验证**：目前主要依赖HTML5原生验证，可增加更完善的前端验证
3. **分页功能**：数据量大时列表需要分页
4. **搜索过滤**：联系人/登记列表可增加搜索功能
5. **日期格式化**：日期显示可本地化美化
6. **TypeScript**：随着规模扩大可考虑引入TS增加类型安全

---

## 十、默认账号信息

| 项 | 值 |
|----|----|
| 用户名 | admin |
| 密码 | admin123 |
| 姓名 | 系统管理员 |
| 密码哈希 | `$2y$10$gAIRZN7xrvkoTKKIP4S13ew5iVgeo2zT5wW6SKEY0AXmmPE/1H6Di` |

---

**文档生成时间**：2026-06-09
