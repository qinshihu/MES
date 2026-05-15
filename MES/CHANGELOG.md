# 更新日志

## [Unreleased]

### 新增功能

- 生产计划管理模块
- 设备管理模块
- 质量管理模块
- 数据看板模块
- 用户认证系统

### 修复问题

- 修复数据库密码哈希值问题
- 修复Dashboard设备状态表格数据为空问题
- 修复Production页面设备列表硬编码问题
- 修复Quality页面订单列表硬编码问题

### 改进优化

- 更新JWT_SECRET为更安全的默认值
- 添加日志目录
- 完善项目文档（README.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md）
- 清理未使用的依赖包（multer, uuid）
- 删除重复文档（DEPLOYMENT.md已合并到README.md）

## [1.0.0] - 2024-01-15

### 新增功能

- 初始化项目结构
- 实现用户登录/注册功能
- 实现生产订单管理功能
- 实现生产记录功能
- 实现生产排程功能
- 实现设备台账管理
- 实现设备OEE分析
- 实现设备维护记录
- 实现质量检验管理
- 实现不良品管理
- 实现质量统计分析
- 实现数据看板
- 实现Docker部署支持

### 技术栈

- 前端：React 18 + TypeScript + Ant Design 5
- 后端：Node.js 18 + Express.js
- 数据库：PostgreSQL 15
- 认证：JWT
- 构建：Vite
- 部署：Docker & Docker Compose

### 贡献者

感谢所有为这个项目做出贡献的开发者！