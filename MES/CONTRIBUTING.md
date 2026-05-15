# 贡献指南

感谢你对 Open MES System 的兴趣！我们欢迎任何形式的贡献。

## 📋 贡献流程

### 1. Fork 项目

首先，点击 GitHub 页面右上角的 "Fork" 按钮，将项目 Fork 到你的账号下。

### 2. 克隆仓库

```bash
git clone https://github.com/your-username/open-mes-system.git
cd open-mes-system
```

### 3. 创建分支

为你的功能或修复创建一个新分支：

```bash
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-fix
```

### 4. 开发代码

在你的分支上进行开发：
- 遵循项目的代码风格
- 确保代码通过所有测试
- 添加必要的测试用例
- 更新相关文档

### 5. 提交代码

```bash
git add .
git commit -m "feat: 添加新功能描述"
# 或
git commit -m "fix: 修复问题描述"
```

### 6. 推送分支

```bash
git push origin feature/your-feature-name
```

### 7. 创建 Pull Request

在 GitHub 上创建一个 Pull Request，描述你的更改内容。

## 📝 代码规范

### 前端规范

- 使用 TypeScript
- 使用 ESLint 进行代码检查
- 遵循 React 最佳实践
- 组件命名使用 PascalCase
- 文件命名使用 kebab-case

### 后端规范

- 使用 Node.js 18+
- 使用 ESLint 进行代码检查
- 路由文件放在 `routes/` 目录
- 中间件放在 `middleware/` 目录
- 工具函数放在 `utils/` 目录

### 提交信息规范

请使用以下格式提交代码：

```
feat: 新增功能描述
fix: 修复问题描述
docs: 更新文档
style: 代码格式调整（不影响功能）
refactor: 重构代码
test: 添加/更新测试
chore: 构建/工具相关
```

## 🧪 测试

### 运行测试

```bash
# 后端测试
cd backend
npm test

# 前端测试
cd frontend
npm test
```

### 添加测试

- 为新增功能添加相应的测试用例
- 确保所有测试通过

## 📄 文档

- 更新 README.md 以反映新功能
- 为复杂功能添加详细文档
- API 更改需更新 API 文档

## 🐛 报告问题

如果你发现了 Bug，请在 GitHub Issues 中提交详细信息：

1. 问题描述
2. 复现步骤
3. 预期行为
4. 实际行为
5. 截图（如果适用）

## 💡 功能建议

欢迎提出功能建议！请在 GitHub Issues 中描述你的想法：

1. 功能描述
2. 使用场景
3. 预期效果

## 📧 联系方式

如有任何问题，请通过以下方式联系我们：

- 提交 GitHub Issue
- 发送邮件至维护者邮箱

再次感谢你的贡献！🎉