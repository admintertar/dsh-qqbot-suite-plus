# DSH QQ Bot Suite

[English](./README_EN.md)

`dsh-qqbot-suite-plus` 是面向 DeepSeek Harness 独立维护的 QQ Bot 插件。项目由腾讯官方 [dsh-qqbot](https://github.com/tencent-connect/dsh-qqbot) 与 [dsh-qqbot-expands](https://github.com/TONG5395/dsh-qqbot-expands) 的公开源码整合、修改而来，在一个插件中维护 QQ 接入、六页统一设置，以及群聊频控、附件审批、私聊问候、表情包、语音和绘画功能。

本项目的 QQ 接入及扩展功能基于上述两个项目的公开源码修改和整合。请参阅各上游项目及其许可证。

当前版本为 **0.1.2**，新增模型提取群记忆、DSH Schedule 自动整理、多群独立触发阈值和记忆文件夹入口，并改进表情包依赖安装与绘图错误提示。完整记录见 [更新日志](./CHANGELOG.md)。

## 本地试用

从仓库根目录运行以下 PowerShell 命令，将本地包安装到单独的 DSH profile。

```powershell
pnpm install --frozen-lockfile
pnpm run build
npx @deepseek-ai/dsh plugin --profile qqbot-suite add "$((Get-Location).Path)"
npx @deepseek-ai/dsh web --profile qqbot-suite
```

打开 **设置 → DSH QQ Bot Suite**，在「基本设置」里扫码或手动绑定。六个设置页覆盖基本设置、私聊、群聊、人设、语音和绘画，可以跨页编辑后统一保存。私聊和群聊分别选择人设，人设页用于管理可复用的人设条目。绑定与白名单成员操作单独确认。语音、绘画密钥只显示配置状态，留空保留原值。旧扩展的 `settings.json` 需对照手动迁移。

## 配置项

| 配置                    | 类型                  | 默认值                      | 说明                                        |
| --------------------- | ------------------- | ------------------------ | ----------------------------------------- |
| `appId`               | string              | **必填**                   | QQ Bot AppID（或通过 `QQBOT_APPID` 环境变量）      |
| `appSecret`           | string              | **必填**                   | QQ Bot AppSecret（或通过 `QQBOT_SECRET` 环境变量） |
| `provider`            | string              | `deepseek-official`      | LLM 提供商名称                                 |
| `model`               | string              | `deepseek-chat`          | 模型名称                                      |
| `preset`              | string              | -                        | Agent preset id                           |
| `cwd`                 | string              | `~/.dsh-qqbot/workspace` | Agent 工作目录；可在设置页修改，支持绝对路径或 `~` 开头         |
| `requireMention`      | boolean             | `true`                   | 群聊是否需要 @bot 才触发                           |
| `personas`            | array               | `[]`                     | 可复用的人设库，设置页支持新建、编辑和删除                  |
| `directPersonaId`     | string              | `''`                     | 私聊使用的人设 ID                                   |
| `groupPersonaId`      | string              | `''`                     | 群聊使用的人设 ID                                   |
| `textChunkLimit`      | number              | `4500`                   | 单条消息最大字符数                                 |
| `streaming`           | boolean             | `true`                   | 是否启用流式输出（群聊始终不启用）                         |
| `sessionIdleTimeout`  | number              | `1800000`                | 会话闲置超时(ms)，默认 30 分钟；`<=0` 表示不回收           |
| `processingTimeoutMs` | number              | `1800000`                | 处理超时(ms)，超时中断当前 turn；`<=0` 表示不超时          |
| `maxQueue`            | number              | `20`                     | 并发队列最大长度（queue 模式忙时缓冲合并上限）                |
| `messageHandlingMode` | `queue`/`interrupt` | `queue`                  | 消息处理方式：排队／插话                              |
| `historyLimit`        | number              | `10`                     | 群历史缓冲条数                                   |
| `askTimeoutMs`        | number              | `300000`                 | 待答问题超时(ms)，默认 5 分钟（ask_user_question）     |
| `showToolResults`     | boolean             | `false`                  | 是否展示工具调用成功结果（错误始终展示）                      |
| `debug`               | boolean             | `false`                  | 调试模式                                      |

「语音」提供阿里云 Token Plan、火山方舟 Agent Plan 和 Fish Audio 三个内置供应商。合成和识别可以分别选择。选好供应商后填写对应的 API Key 并保存，阿里使用 `sk-sp-` 开头的套餐 Key。群聊频控、私聊主动问候、表情包和绘画服务可在对应标签中编辑。配置键名与默认值可参阅 `src/config.ts`。

### 消息处理方式（messageHandlingMode）

默认「排队」：当前任务结束后再处理新消息；切到「插话」后，任务进行中的新消息会立即补充到当前任务，不再排队。切换需保存并重载插件，会中断进行中的任务。

### 群记忆（groupMemory）

在“群聊 → 群记忆”中开启并保存后，插件会自动创建或恢复当前账号在此 DSH profile 下的“QQ 群记忆整理”Schedule，关闭后暂停同一任务。DSH 需要保持运行才能执行定时任务。

每个群独立积累消息。达到“立即整理条数”阈值时提前请求执行，定时周期也会处理积压消息。多个群共用一个整理任务，按群分别提取，使用各群实际模型或独立配置的提取模型。群聊频控决定是否接话，记忆收集在其之前执行。

| 配置 | 默认值 | 说明 |
| --- | --- | --- |
| `groupMemory.enabled` | `false` | 启用群记忆并创建或恢复 Schedule |
| `groupMemory.extractionProvider` | 空 | 提取模型提供方，留空继承群聊提供方 |
| `groupMemory.extractionModel` | 空 | 提取模型，留空跟随各群实际使用的模型 |
| `groupMemory.maxMessages` | `10000` | 每群提前触发整理的消息条数阈值，范围 100–100000 |
| `groupMemory.maxBytes` | `50000000` | 当前账号待整理队列字节上限，另有 100000 条容量上限 |
| `groupMemory.flushIntervalMs` | `900000` | Schedule 整理周期，单位毫秒，默认 15 分钟 |

后台模型结合多人对话提取画像、活动、承诺和决定。待整理消息持久化，失败后保留重试。查询使用已整理的事实，刚收到的信息可能要等下一次整理后进入长期记忆。“忘掉我的偏好”“忘掉我的昵称”“忘掉我的画像”等请求即时处理。

“打开文件夹”按钮打开当前账号的成员画像 Markdown 目录，目录显示机器人名称与群名称。SQLite 保存事实，Markdown 是导出结果，手动编辑文件不会反向修改事实库。详细运行方式见 [群记忆文档](./docs/GROUP-MEMORY-CONFIG.md)。

### 表情包图库

在“绘画”标签启用表情包工具时，插件会检测 `dsh-meme`。缺失时通过 DSH 插件管理器安装，发现可用图库后填入目录和发送路径白名单，保存配置后使用。

### 访问控制（access）

| 配置                   | 类型                            | 默认值    | 说明                            |
| -------------------- | ----------------------------- | ------ | ----------------------------- |
| `access.c2cMode`     | `open`/`allowlist`/`disabled` | `allowlist` | 私聊访问模式                    |
| `access.c2cAllow`    | string[]                      | `[]`   | 私聊白名单（user openid）            |
| `access.groupMode`   | `open`/`allowlist`/`disabled` | `allowlist` | 群聊访问模式                    |
| `access.groupAllow`  | string[]                      | `[]`   | 群聊白名单（group openid）           |
| `access.commandMode` | `open`/`allowlist`/`disabled` | `allowlist` | QQ 斜杠命令模式，白名单按发送者 OpenID 独立校验 |

QQ 斜杠命令与群聊、私聊共用“所有人／白名单／关闭”模式：先按接入规则进入对话，再按发送者身份校验命令；审批和提问按钮沿用各自鉴权。命令白名单保存在独立的身份文件中，切换模式不影响名单。

首次安装时私聊、群聊和斜杠命令均默认为白名单模式，名单为空会拒绝所有未授权请求。先在设置页扫码绑定账号，再用配对码或手动 OpenID 将获准用户和群加入对应白名单。三类名单（私聊、群、命令）均支持 **配对码**、**手动按 OpenID 批量添加** 和 **导出/复制**。注意 OpenID 不是 QQ 号或群号；拿不到 OpenID 时用配对码添加。

- **配对码**：在账号设置中生成，让用户在对应对话里直接发给机器人即可加入名单。同一码可连续添加多人，错误场景（群码发到私聊等）不影响其有效性。
- **撤销语义**：移除身份后，移除前生成的同类配对码不能将其重新加回，重新授权需生成新码；其余人仍可继续认领。

配置接口的 GET 返回 `config.accessRevision`，更新 `access` 时应一并提交该值；名单或模式已变化时返回 409，不覆盖现有授权。

### 主动推送（proactiveDelivery）

QQ 入站触发的回合始终被动回复；定时任务等服务回合始终主动推送到 QQ。下表只控制「非 QQ 输入（如桌面续聊 QQ 会话）」的回合：

| 配置                                | 类型                | 默认值   | 说明                                   |
| --------------------------------- | ----------------- | ----- | ------------------------------------ |
| `proactiveDelivery.externalTurns` | `off`/`c2c`/`all` | `c2c` | `off` 不推送；`c2c` 仅推送私聊；`all` 私聊和群聊都推送 |

### 富媒体理解（media）

| 配置               | 类型      | 默认值    | 说明                        |
| ---------------- | ------- | ------ | ------------------------- |
| `media.enabled`  | boolean | `true` | 是否启用富媒体理解（图片/视频下载 + 工具分析） |
| `media.maxMB`    | number  | `200`  | 富媒体下载大小上限(MB)             |
| `media.ttlHours` | number  | `24`   | 富媒体存活时长(小时)，0=永不过期        |

### 视觉理解（vision）

| 配置                 | 类型      | 默认值      | 说明                                |
| ------------------ | ------- | -------- | --------------------------------- |
| `vision.enabled`   | boolean | `false`  | 是否启用视觉理解（qqbot_describe_image 工具） |
| `vision.provider`  | string  | -        | 视觉模型 provider（如 pi-ai）            |
| `vision.model`     | string  | -        | 视觉模型 id（如 qwen-vl-max）            |
| `vision.maxBytes`  | number  | `10MB`   | 图片字节上限                            |
| `vision.maxTokens` | number  | `1024`   | 输出 token 上限                       |
| `vision.timeoutMs` | number  | `120000` | 视觉调用超时(ms)                        |

### 附件发送（sendFile）

| 配置                       | 类型       | 默认值    | 说明                                    |
| ------------------------ | -------- | ------ | ------------------------------------- |
| `sendFile.restrictPaths` | boolean  | `true` | 是否启用路径白名单（仅 media + cwd + extraRoots） |
| `sendFile.extraRoots`    | string[] | `[]`   | 额外允许访问的根目录                            |

## 内置命令

| 命令                           | 说明                        |
| ---------------------------- | ------------------------- |
| `/new`（别名 `/reset` `/clear`） | 开始新会话（清空上下文）              |
| `/compact`                   | 压缩会话历史（摘要替换旧记录，保留上下文）     |
| `/unarchive`（别名 `/restore`）  | 取消归档当前会话（归档后消息不会被处理）      |
| `/model`                     | 查看或切换模型                   |
| `/preset`                    | 查看或切换 agent preset（新会话生效） |
| `/stop`                      | 中止当前生成                    |
| `/bot-ping`                  | 网络延迟检测（返回传输与处理耗时）         |
| `/bot-version`               | 查看版本信息                    |
| `/bot-status`                | 查看当前会话状态                  |
| `/bot-help`                  | 查看所有指令                    |

## 会话路由

sessionKey: `qqbot:${appId}:${scope}:${peerId}`，新会话铸造 UUID 会话 id 并持久化到 `model-prefs.json`，重启后按持久化 id 恢复；0.5.x 老会话按原派生 id 沿用。

解析策略：进程内复用 → 持久化恢复 → 全新创建。

QQ 群聊和私聊会按场景使用各自选中的人设，恢复会话时继续使用对应配置。

## 设计原则

- **纯 Cordis 插件** — 遵循 dsh "Plugins, not loop changes" 原则
- **声明式依赖** — `inject = ['agents']`，不直接耦合其他插件
- **会话隔离** — 每个 QQ 私聊用户/群聊各一个独立 Agent
- **Preset 支持** — 可通过 `agent-presets` 服务挂载预设（工具集、prompt 等）
- **闲置回收** — 超时自动 dispose Agent，防止内存泄漏（回收后仍可按会话映射主动推送）
- **Markdown 输出** — 回复以 Markdown 格式发送，支持代码块/表格感知切分
- **图片理解** — 支持 `qqbot_describe_image` 视觉理解，可分析用户发送的图片
- **附件发送** — 支持 `qqbot_send_file` 将本地文件发送给用户（默认启用路径白名单）
- **问答互动** — 支持 `ask_user_question`，单选生成内联按钮（点一个其余变灰）、多选回复编号，逐题推进 + 问题级超时
- **操作确认** — 支持 `approval/request`，关键操作通过「允许/拒绝」按钮请求用户确认

## 开发验证

```sh
pnpm run typecheck:client
pnpm test
pnpm run build
```

## License

[MIT](./LICENSE)
