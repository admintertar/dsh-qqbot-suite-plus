# 提供群聊 dry-run 与管理操作审计

## What to build

运营者可以在不执行外部写操作的情况下检查群聊工具请求，并查询受控操作的结果记录。

## Acceptance criteria

- [ ] dry-run 模式对会改变群状态或外部数据的操作只返回计划结果，不执行实际写入。
- [ ] 操作记录包含发起会话、调用工具、目标、时间和结果，不记录密钥或不必要的正文内容。
- [ ] dry-run 与审计遵循现有群聊预设和工具 guard，不扩大权限。
- [ ] dry-run 结果和真实执行路径可以区分，失败记录可查询。
- [ ] 测试证明 dry-run 不产生外部副作用，群范围隔离有效。

## Blocked by

None (can start immediately)
