# 支持群内猜数字小游戏

## What to build

群成员可以在 QQ 群发起并参与猜数字游戏，每个群的游戏进度彼此隔离。

## Acceptance criteria

- [ ] 群成员可开始一局、查看游戏规则、提交猜测并结束游戏。
- [ ] 游戏答案、回合和玩家按 QQ Bot AppID 与群 OpenID 隔离。
- [ ] 支持正常结束、取消、超时清理和机器人重启后的状态恢复。
- [ ] 仅影响对应群当前进行的游戏，错误输入不会破坏游戏状态。
- [ ] 群游戏状态以入站/出站集成测试验证。

## Blocked by

None (can start immediately)
