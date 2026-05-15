# Open MES System

[![GitHub license](https://img.shields.io/github/license/openmes/open-mes-system)](https://github.com/openmes/open-mes-system/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/openmes/open-mes-system)](https://github.com/openmes/open-mes-system/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/openmes/open-mes-system)](https://github.com/openmes/open-mes-system/network)
[![GitHub issues](https://img.shields.io/github/issues/openmes/open-mes-system)](https://github.com/openmes/open-mes-system/issues)
[![GitHub pull requests](https://img.shields.io/github/issues-pr/openmes/open-mes-system)](https://github.com/openmes/open-mes-system/pulls)

开源制造业执行系统（MES），专为中小型制造企业设计的现代化生产管理平台。

## 🎯 功能特性

### 核心功能模块

- **生产计划管理**
  - 生产订单管理（创建、编辑、查看）
  - 生产排程（按优先级和日期排序）
  - 生产记录跟踪

- **生产执行监控**
  - 实时生产进度跟踪
  - 生产数据记录
  - 工单状态管理

- **设备管理**
  - 设备台账管理
  - 设备状态监控
  - 维护保养记录
  - OEE（整体设备效率）分析

- **质量管理**
  - 质量检验记录
  - 不良品管理
  - 质量统计分析
  - 不良率趋势分析

- **数据看板**
  - 生产数据概览
  - 设备状态监控
  - 质量指标统计
  - 趋势图表分析

## 🛠️ 技术栈

### 前端
- React 18
- TypeScript
- Ant Design 5
- React Router 6
- Recharts（图表库）
- Axios（HTTP客户端）
- Vite（构建工具）

### 后端
- Node.js 18
- Express.js
- PostgreSQL 15
- JWT认证
- Winston（日志管理）

### 部署
- Docker & Docker Compose
- Nginx（前端服务）

## 🚀 快速开始

### 环境要求

- Node.js 18+
- PostgreSQL 15+
- Docker & Docker Compose（推荐）

### 使用Docker部署（推荐）

1. 克隆项目
```bash
git clone https://github.com/openmes/open-mes-system.git
cd open-mes-system
```

2. 配置环境变量
```bash
cp .env.example .env
# 编辑.env文件，根据需要修改配置
```

3. 启动所有服务
```bash
docker-compose up -d
```

4. 访问应用
- 前端：http://localhost:3000
- 后端API：http://localhost:3001
- 数据库：localhost:5432

5. 默认登录账号
- 用户名：admin
- 密码：admin123

### 本地开发

1. 安装依赖
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

2. 配置数据库
```bash
# 创建数据库
createdb mes_system

# 执行初始化脚本
psql -d mes_system -f database/init.sql
```

3. 配置环境变量
```bash
cp .env.example .env
# 编辑.env文件，配置数据库连接信息
```

4. 启动开发服务器
```bash
# 在项目根目录
npm run dev
```

5. 访问应用
- 前端：http://localhost:3000
- 后端API：http://localhost:3001

## 📁 项目结构

```
open-mes-system/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── routes/         # API路由
│   │   │   ├── auth.js     # 认证路由
│   │   │   ├── production.js  # 生产管理路由
│   │   │   ├── equipment.js   # 设备管理路由
│   │   │   ├── quality.js     # 质量管理路由
│   │   │   └── dashboard.js   # 看板路由
│   │   ├── middleware/     # 中间件
│   │   │   └── auth.js     # 认证中间件
│   │   ├── utils/          # 工具函数
│   │   │   └── logger.js   # 日志工具
│   │   └── index.js        # 入口文件
│   ├── logs/               # 日志目录
│   ├── package.json
│   └── Dockerfile
├── frontend/                # 前端应用
│   ├── src/
│   │   ├── components/     # React组件
│   │   │   └── AppLayout.tsx
│   │   ├── pages/          # 页面组件
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Production.tsx
│   │   │   ├── Equipment.tsx
│   │   │   └── Quality.tsx
│   │   ├── App.tsx         # 主应用组件
│   │   ├── main.tsx        # 入口文件
│   │   └── index.css       # 全局样式
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
├── database/               # 数据库脚本
│   └── init.sql           # 数据库初始化脚本
├── docker-compose.yml      # Docker编排配置
├── .env.example           # 环境变量示例
├── .gitignore
├── README.md
├── LICENSE
├── CONTRIBUTING.md        # 贡献指南
├── CODE_OF_CONDUCT.md     # 行为准则
├── SECURITY.md            # 安全说明
└── CHANGELOG.md           # 更新日志
```

## 📡 API文档

### 认证接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/auth/login` | 用户登录 |
| POST | `/api/auth/register` | 用户注册 |

### 生产管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/production/orders` | 获取生产订单列表 |
| POST | `/api/production/orders` | 创建生产订单 |
| PUT | `/api/production/orders/:id` | 更新生产订单 |
| GET | `/api/production/records` | 获取生产记录 |
| POST | `/api/production/records` | 创建生产记录 |
| GET | `/api/production/schedule` | 获取生产排程 |

### 设备管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/equipment` | 获取设备列表 |
| POST | `/api/equipment` | 创建设备 |
| PUT | `/api/equipment/:id` | 更新设备 |
| GET | `/api/equipment/:id/oee` | 获取设备OEE数据 |
| POST | `/api/equipment/:id/oee` | 创建OEE数据 |
| GET | `/api/equipment/:id/maintenance` | 获取维护记录 |
| POST | `/api/equipment/:id/maintenance` | 创建维护记录 |

### 质量管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/quality/inspections` | 获取质量检验列表 |
| POST | `/api/quality/inspections` | 创建质量检验 |
| GET | `/api/quality/defects` | 获取不良品记录 |
| POST | `/api/quality/defects` | 创建不良品记录 |
| GET | `/api/quality/statistics` | 获取质量统计数据 |

### 看板接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/dashboard/overview` | 获取概览数据 |
| GET | `/api/dashboard/production-trend` | 获取生产趋势 |
| GET | `/api/dashboard/quality-trend` | 获取质量趋势 |
| GET | `/api/dashboard/equipment-status` | 获取设备状态 |

## 🗄️ 数据库设计

### 主要数据表

| 表名 | 说明 |
|------|------|
| `users` | 用户表 |
| `production_orders` | 生产订单表 |
| `production_records` | 生产记录表 |
| `equipment` | 设备表 |
| `oee_data` | OEE数据表 |
| `maintenance_records` | 维护记录表 |
| `quality_inspections` | 质量检验表 |
| `defect_records` | 不良品记录表 |

## 🤝 贡献指南

欢迎贡献代码！请参阅 [CONTRIBUTING.md](CONTRIBUTING.md) 获取详细信息。

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件。

## 📧 联系方式

如有问题或建议，请提交 Issue 或联系项目维护者。

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者。