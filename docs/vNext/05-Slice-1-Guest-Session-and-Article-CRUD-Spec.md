# Slice 1 Feature Spec: Guest Session 与 Article CRUD

**状态**: In Progress
**日期**: 2026-03-20

## 1. 目标

交付新版后端轨道上的第一条真实业务链路：

- 匿名工作区创建 / 识别
- 文章 create / list
- 输入校验
- 按工作区隔离数据

## 2. 当前范围

本轮只做：

- `GET /api/session/me`
- `GET /api/articles`
- `POST /api/articles`
- in-memory repository

本轮不做：

- 更新 / 删除
- SQLite 持久化
- 前端接线

## 3. 用户故事

### US-01 首次访问

作为首次访问的用户，我访问会话接口时应自动获得匿名工作区，并在后续请求中复用。

### US-02 新建文章

作为用户，我提交合法标题和正文后，应创建文章并返回结果。

### US-03 查看文章列表

作为用户，我应只能看到当前工作区内的文章。

## 4. 验收标准

- 首次请求 `GET /api/session/me` 返回 `guest` session 并设置 cookie
- 带同一 cookie 的文章请求共享同一工作区
- `content.trim()` 为空时返回 400
- 不同工作区之间文章不可见

## 5. 测试清单

- session creation test
- article create and list happy path
- blank content validation test
- cross-session isolation test
