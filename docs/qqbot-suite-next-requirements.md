# QQ Bot Suite 设置与需求进度

更新于 2026-12-09。桌面端使用同一个 `dsh-qqbot-suite-plus` 插件提供基本设置、私聊、群聊、人设、语音和绘画六页。

## 六页设置布局与保存

- 六页共用 DSH「设置 → 通用设置」的行布局。左列放标题和说明，右列放输入框、开关或选择器。内容区宽度 ≤ 440 px 时，整页统一改为上下排列，给长模型名和多段选项留出空间。
- 人设页管理多个 Markdown 人设，支持创建、重命名、编辑和删除。私聊、群聊分别选择一个人设，允许共用同一条目。删除时清除引用。
- 表单滚动区两侧留有内边距，输入框宽度包含自身边框和内边距。标签和保存按钮占独立区域，滚轮和触控板可以将最后一项完整滚入视野，滚动条始终隐藏。
- 模型与预设的保存接口和配置校验共用可编辑字段定义。已在临时桌面配置中验证 `directProvider`、`directModel`、`groupProvider`、`groupModel`、`groupPreset` 的写入与清空。
- 如果保存时仍提示“不支持的字段”，先记下未保存的值，再从系统托盘完全退出 DSH 并重新打开，让 Host 加载桌面配置指向的新构建。密钥需要单独保管，前端草稿会过滤密钥。

## 私聊和群聊分别选模型

私聊和群聊都可以从与基本设置相同的列表选模型，留空即跟随基本设置。新建和恢复会话共用同一优先级，从高到低依次为当前 QQ 用户或群的 `/model` 选择、该范围的设置、基本设置、DSH 默认模型。范围内只填模型名时沿用基础路由的供应商。`/model reset` 清除当前 QQ 用户或群的单独选择。

## QQ 会话名称

QQ 消息触发会话时，私聊优先取发件人昵称，群聊优先取群名。消息缺少名称时会尝试 QQ 资料接口，若接口超时或缺少权限，则显示「QQ 用户 + OpenID」或「QQ 群 + OpenID」。群消息的发件人昵称只代表个人。插件通过 DSH 的会话标题服务写入名称，保留已有标题。`/new` 之后的下一条普通消息会走同一命名流程。真实账号能否显示昵称或群名取决于 QQ 返回的字段和机器人权限。

## 群聊 Agent 预设

群聊默认使用内置 `qqbot-suite-group-safe`。它只向模型公开本插件已注册且在允许列表内的工具，包括当前群文件发送、绘画、视觉、表情包和语音。执行时再检查工具来源、目标和媒体访问范围，仅允许读取该会话获准使用的媒体。Bash、通用文件系统工具、子代理等均排除在默认预设之外。内置策略装载或验证失败时，群聊停止处理该次请求。

桌面端可以显式选择其他群聊预设，该选择会改变工具权限。群内 `/preset` 可查看当前选择，切换入口在桌面。换回安全预设后，已有高权限历史会保留，后续 QQ 消息使用符合当前预设的会话。

## 语音服务

语音合成（TTS）与识别（ASR）分别选择供应商。选中内置供应商后，插件会填好对应的服务地址、模型或资源 ID。切换供应商后需填写新服务的 API Key。以下配置于 2026-12-04 对照官方资料核验。Windows 的 TTS、ASR 和图片生成通过系统代理请求服务。

| 供应商 | 插件支持 | 使用条件与资料 |
| --- | --- | --- |
| 阿里云 Token Plan | TTS、ASR | 使用 `sk-sp-` 开头的套餐专属 API Key。默认合成模型 `qwen-audio-3.0-tts-plus`，音色 `longanhuan_v3.6`。识别模型 `qwen-audio-3.0-asr-flash`，单次最长 5 分钟。可用模型以所购套餐为准。[套餐合成接口](https://help.aliyun.com/zh/model-studio/token-plan-speech-synthesis) · [套餐识别接口](https://help.aliyun.com/zh/model-studio/token-plan-speech-recognition) |
| 火山方舟 Agent Plan | TTS、ASR | 使用套餐 API Key。套餐提供豆包语音合成 2.0 和识别 2.0，使用专属 `/api/v3/plan/` 接口。当前插件的套餐 ASR 接受 16 kHz、16 位、单声道 PCM WAV。[套餐](https://www.volcengine.com/activity/agentplan) · [接口文档](https://www.volcengine.com/docs/82379/2516286?lang=zh) · [接入说明](https://www.volcengine.com/docs/82379/2366394?lang=zh) |
| Fish Audio | TTS、ASR | 使用 Fish 的 API Key 与原生 `/v1/tts`、`/v1/asr`，模型通过请求头选择。[合成](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech) · [识别](https://docs.fish.audio/api-reference/endpoint/openapi-v1/speech-to-text) |

「自定义端点」用于手动配置服务。旧版已保存的 OpenAI、GPT-SoVITS 或火山独立语音继续使用原有配置，设置页会标注「原配置」。

## 绘画与系统代理

「绘画」内置皮皮智绘和火山方舟 Agent Plan。皮皮默认使用 `image-1`，也支持 `image-2`。方舟使用套餐专属的 `/api/plan/v3/images/generations`，默认模型为 `doubao-seedream-5.0-pro`，尺寸为 `2K`。[方舟视觉模型文档](https://www.volcengine.com/docs/82379/2375486?lang=zh)

Windows 上的语音服务和绘画服务按目标地址读取当前用户的系统代理设置，支持本机的 HTTP 代理与系统直连例外。设置变化会在代理缓存到期后重新读取，缓存时间为 30 秒。

## 验证范围

- 从本机 DSH Desktop 的前端资源加载原生组件与样式，并从已安装插件路径加载构建。对插件主页和设置弹窗两个入口，分别验证 320、480、760 px 的六个标签页，共 36 种组合。检查控件右边缘、横向溢出、末行可见性和滚动条隐藏。
- 使用桌面端同版本的工具服务与原生执行器，在隔离环境中确认群聊安全预设能够调用允许的 Suite 工具，并在可见性和执行两处拒绝未授权工具。
- 在本机 DSH 的 Node 运行时通过已构建插件完成 Fish Audio、方舟 Agent Plan 的真实语音合成，以及皮皮智绘、方舟 Agent Plan 的真实单张文生图。QQ 聊天内的最终投递和 ASR 线上调用需分别验证。
