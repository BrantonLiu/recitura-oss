# Recitura vNext Spec 驱动与并行 TDD 计划

**状态**: Draft v1
**日期**: 2026-03-20

## 1. 目标

把“先写页面、再补逻辑、最后补测试”的开发方式，替换成：

1. 先定 Spec
2. 再定 contract
3. 先写失败测试
4. 最后写最小实现

## 2. Spec 驱动规则

### 2.1 Spec 层级

- L0: 产品与工程 Spec
- L1: 架构设计
- L2: 单个垂直切片的 Feature Spec
- L3: 测试用例与验收清单

任何开发都必须从 L2 开始落单个切片说明，至少包含：

- 用户故事
- 输入 / 输出
- 状态变化
- 错误分支
- 验收标准

### 2.2 开发前置条件

满足以下条件才允许开始编码：

- Feature Spec 已创建
- contract 已定义
- 失败测试已写出
- 进度表已登记

## 3. 并行 TDD 的拆分方式

### 3.1 Lane A: Domain Lane

负责：

- tokenization
- masking
- scoring
- mastery aggregation

测试类型：

- 纯函数单元测试
- fixture 驱动的边界测试

### 3.2 Lane B: API Lane

负责：

- session
- articles
- practice session persistence
- settings
- AI title route

测试类型：

- route contract test
- repository integration test
- security / validation test

### 3.3 Lane C: Web Lane

负责：

- 路由壳层
- 页面状态机
- 表单与用户交互
- 结果展示

测试类型：

- component test
- page-level integration test
- Playwright E2E

### 3.4 并行条件

只有在依赖边界明确时才允许并行：

- contracts 先行
- domain 独立于 UI / API
- API 与 Web 仅通过 shared contracts 耦合

## 4. 测试金字塔

### 4.1 Unit

覆盖对象：

- domain pure function
- mapper / formatter
- score calculator

工具：

- Vitest

### 4.2 Integration

覆盖对象：

- API route + service + repository
- Angular feature + store + http client stub

工具：

- Vitest
- Angular TestBed

### 4.3 End-to-End

覆盖对象：

- 首次进入并创建工作区
- 新建文章
- 开始练习
- 完成练习并保存结果
- AI 标题失败降级

工具：

- Playwright

## 5. 首批切片顺序

### Slice 0: Foundation

目标：

- workspace 脚手架
- lint / typecheck / test baseline
- shared contracts
- root scripts

先写测试：

- workspace smoke test
- domain package smoke test
- api app boot test

### Slice 1: Guest Session + Article CRUD

目标：

- 匿名工作区
- 文章 CRUD
- 列表、详情、编辑页

先写测试：

- session cookie contract
- article repository contract
- article list/create/edit/delete E2E

### Slice 2: Practice Engine

目标：

- tokenization
- masking
- per-word input
- summary persistence

先写测试：

- tokenizer fixture test
- masking probability test
- practice result aggregation test
- practice happy path E2E

### Slice 3: Settings

目标：

- 默认难度
- 遮罩概率
- 停用词设置

先写测试：

- settings contract test
- settings persistence integration test
- settings mutation E2E

### Slice 4: AI Title

目标：

- 服务端标题生成
- 限流
- 错误降级

先写测试：

- route validation test
- service fallback test
- UI degrade test

### Slice 5: Release Hardening

目标：

- 同源生产启动
- request logging
- release checklist

先写测试：

- production boot smoke test
- asset serving smoke test
- health endpoint smoke test

## 6. Commit 纪律

### 6.1 何时 commit

- 文档基线完成后
- 每个垂直切片全绿后
- 重要架构变更完成后
- 回归修复完成后

### 6.2 Commit 粒度

每个 commit 只做一件完整的事：

- `docs: add vNext redesign baseline`
- `feat(session): add guest workspace contract and persistence`
- `feat(practice): add masking engine and session summary`
- `test(e2e): cover article create and practice flow`

### 6.3 禁止事项

- 大量混杂改动一次性提交
- 测试红灯时提交功能完成状态
- 未更新 `DEVELOPMENT_PROGRESS.md` 就提交

## 7. Definition of Done

单个切片完成，必须同时满足：

- Feature Spec 已更新
- contract 已稳定
- 单测通过
- 集成测试通过
- 必要的 E2E 通过
- 进度表更新
- commit 已保存

## 8. 开发进度表使用规则

`DEVELOPMENT_PROGRESS.md` 是当前阶段的显性记忆板，至少维护以下内容：

- 当前阶段
- 已完成切片
- 进行中切片
- 风险 / 阻塞
- 下一步动作
- 对应 commit

## 9. 当前执行策略

本轮先完成：

1. 重设计 Spec
2. 架构设计
3. Spec 驱动与并行 TDD 规则
4. 开发进度表

设计冻结后，再开始正式开发的 Slice 0。
