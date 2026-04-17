# 星汇智慧空间运维中枢

一个基于 React + TypeScript + Vite 的智慧空间设备监控与 AI 工单助手前端项目，对接题目中提供的 mock server。

## 功能概览

- 设备看板：楼栋切换、状态筛选、类型筛选、统计概览、设备详情、告警面板
- 工单管理：工单列表、状态筛选、工单详情、状态推进、创建工单
- AI 助手：接入 `POST /api/chat`，支持完整 tool calling 循环和中间状态可视化
- Bug 修复：修复并集成了题目提供的 `buggy-component.tsx` 告警面板
- 测试：覆盖 tool calling 流程、领域规则和告警面板关键行为

## 运行方式

### 1. 启动 mock server

```bash
cd interview-dev-package/attachments/mock-server
npm install
npm start
```

服务默认运行在 `http://localhost:3001`。

### 2. 启动前端

```bash
# 仓库根目录
npm install
npm run dev
```

如果你本地使用 `pnpm`，同样可以在根目录执行：

```bash
pnpm install
pnpm dev
```

开发环境通过 Vite 代理把 `/api/*` 请求转发到 `http://localhost:3001`。

## 校验命令

```bash
npm run test:run
npm run build
```

## 目录说明

```text
src/
  components/        页面组件与交互面板
  lib/               API、领域工具、聊天 tool loop、测试
  test/              Vitest 全局测试设置
docs/
  bug-fix-report.md  Bug 修复说明
  design-notes.md    设计说明
  ai-usage-summary.md AI 使用总结
openspec/
  changes/           OpenSpec proposal / design / tasks
```

## 交付文档

- [Bug 修复说明](./docs/bug-fix-report.md)
- [设计说明](./docs/design-notes.md)
- [AI 使用总结](./docs/ai-usage-summary.md)
- [OpenSpec 变更](./openspec/changes/build-smart-space-ops-console/)
