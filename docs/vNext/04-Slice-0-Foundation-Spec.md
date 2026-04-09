# Slice 0 Feature Spec: Workspace 与测试基线

**状态**: In Progress
**日期**: 2026-03-20

## 1. 目标

为 vNext 建立一条不依赖 legacy 代码的新开发轨道，至少包含：

- workspace 目录骨架
- shared contracts package
- shared domain package
- 独立的 Vitest 入口
- root 级 typecheck / test 脚本

## 2. 非目标

- 不迁移现有 Angular 页面
- 不实现真实 API
- 不接入数据库
- 不修改现有视觉系统

## 3. 交付物

- `apps/` 与 `packages/` 目录建立
- `packages/contracts` 可被导入
- `packages/domain` 有最小可运行领域逻辑
- `npm run slice0:check` 可执行并通过

## 4. 验收标准

- root workspace 声明有效
- `typecheck:vnext` 通过
- `test:vnext` 通过
- 至少一组 domain 测试覆盖核心评分基线

## 5. 实现切分

1. 增加 workspace 配置
2. 创建 package skeleton
3. 写一组 domain 基础函数和测试
4. 跑通 `slice0:check`
5. 更新进度表并 commit
