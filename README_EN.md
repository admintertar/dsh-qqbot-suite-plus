# DSH QQ Bot Suite

[简体中文](./README.md)

`dsh-qqbot-suite-plus` is an independently maintained QQ Bot plugin for DeepSeek Harness. It integrates and modifies public source code from Tencent's official [dsh-qqbot](https://github.com/tencent-connect/dsh-qqbot) and [dsh-qqbot-expands](https://github.com/TONG5395/dsh-qqbot-expands), bringing QQ connectivity, six unified settings tabs, group rate control, attachment approvals, private-chat greetings, memes, voice and drawing into one plugin.

QQ connectivity and extension features are modified and integrated from the public source code of the two projects above. See each upstream project and its license.

The current version is **0.1.2**, adding model-based group memory, DSH Schedule integration, independent message thresholds per group, and a memory-folder action. It also improves meme dependency installation and drawing error feedback. See the [changelog](./CHANGELOG_EN.md).

## Try the local build

Run these PowerShell commands from the repository root to add the local plugin to a separate DSH profile.

```powershell
pnpm install --frozen-lockfile
pnpm run build
npx @deepseek-ai/dsh plugin --profile qqbot-suite add "$((Get-Location).Path)"
npx @deepseek-ai/dsh web --profile qqbot-suite
```

Open **Settings → DSH QQ Bot Suite** and bind the account under 基本设置 (Basic). The six tabs cover Basic, Private Chat, Group Chat, Persona, Voice and Drawing. Manage reusable persona entries in the Persona tab, then select one independently for direct chats and group chats. A single Save applies the form edits across tabs. Account binding and roster actions have separate controls. Voice and drawing keys show only their configured status. Leaving them blank preserves the existing keys. Previous extension settings from `settings.json` can be migrated manually.

## Configuration

| Config | Type | Default | Description |
|------|------|--------|------|
| `appId` | string | **required** | QQ Bot AppID (or via `QQBOT_APPID` env var) |
| `appSecret` | string | **required** | QQ Bot AppSecret (or via `QQBOT_SECRET` env var) |
| `provider` | string | `deepseek-official` | LLM provider name |
| `model` | string | `deepseek-chat` | Model name |
| `preset` | string | - | Agent preset id |
| `cwd` | string | `~/.dsh-qqbot/workspace` | Agent working directory; editable in settings, accepts an absolute path or one starting with `~` |
| `requireMention` | boolean | `true` | Whether group messages require @bot to trigger |
| `personas` | array | `[]` | Reusable persona library, managed in settings |
| `directPersonaId` | string | `''` | Persona ID selected for direct chats |
| `groupPersonaId` | string | `''` | Persona ID selected for group chats |
| `textChunkLimit` | number | `4500` | Max chars per message |
| `streaming` | boolean | `true` | Enable streaming output (always disabled in groups) |
| `sessionIdleTimeout` | number | `0` | Session idle timeout (ms), disabled by default and left to host lifecycle; `<=0` disables eviction |
| `processingTimeoutMs` | number | `1800000` | Processing timeout (ms), aborts the current turn; `<=0` disables it |
| `maxQueue` | number | `20` | Max concurrent queue length (merge-buffer cap in queue mode) |
| `messageHandlingMode` | `queue`/`interrupt` | `queue` | How new messages are handled while a task is running |
| `historyLimit` | number | `10` | Group history buffer size |
| `askTimeoutMs` | number | `300000` | Question timeout (ms), default 5 min (ask_user_question) |
| `showToolResults` | boolean | `false` | Show successful tool-call results (errors always shown) |
| `debug` | boolean | `false` | Debug mode |

### Message handling mode (messageHandlingMode)

Defaults to **queue** (new messages are handled after the current task finishes); switch to **interrupt** to inject new messages into the running task immediately instead of queuing. Switching requires saving and reloading the plugin, which interrupts any running task.

### Group memory (groupMemory)

Enable group memory under Group Chat and save to create or resume the account's “QQ 群记忆整理” task in the current DSH profile. Disabling memory pauses the same Schedule. DSH must be running to execute scheduled work.

Each group counts pending messages independently. Reaching its threshold requests an early run, while periodic runs also process pending input. One task coordinates the account's groups, with separate extraction contexts and model routing for each group. Memory collection happens before group reply rate control.

| Config | Default | Description |
| --- | --- | --- |
| `groupMemory.enabled` | `false` | Enable memory and create or resume its Schedule |
| `groupMemory.extractionProvider` | Empty | Extraction provider, inheriting the group provider when empty |
| `groupMemory.extractionModel` | Empty | Independent extraction model, otherwise use each group's actual model |
| `groupMemory.maxMessages` | `10000` | Early-run message threshold per group, range 100–100000 |
| `groupMemory.maxBytes` | `50000000` | Pending queue byte limit per account, with a separate 100000-message capacity limit |
| `groupMemory.flushIntervalMs` | `900000` | Schedule interval in milliseconds, default 15 minutes |

The background model extracts member profiles, events, promises and decisions from conversation context. Pending input survives restarts and remains available after failures. Recall reads committed facts, so new information may become available after the next extraction run. Explicit requests to forget a nickname, preferences or a profile take effect immediately.

The folder action opens exported member portraits under readable bot and group directory names. SQLite owns the facts. Editing Markdown files does not update the database. See the [group memory documentation](./docs/GROUP-MEMORY-CONFIG.md) for details.

### Meme library

Enabling the meme tool in Drawing detects `dsh-meme` and installs it through the DSH plugin manager when missing. Once a library is found, its directory and delivery path allowlist are filled in. Save the configuration to apply them.

### Access control (access)

| Config | Type | Default | Description |
|------|------|--------|------|
| `access.c2cMode` | `open`/`allowlist`/`disabled` | `allowlist` | Direct-chat access mode |
| `access.c2cAllow` | string[] | `[]` | Direct-chat allowlist (user openid) |
| `access.groupMode` | `open`/`allowlist`/`disabled` | `allowlist` | Group access mode |
| `access.groupAllow` | string[] | `[]` | Group allowlist (group openid) |
| `access.commandMode` | `open`/`allowlist`/`disabled` | `allowlist` | Slash-command mode; the allowlist is checked per sender OpenID |

Slash commands share the same open / allowlist / disabled modes as chats: a message first passes the chat admission rules, then the command is authorized by sender identity. Approval and question buttons keep their own authorization. The command roster lives in a separate identity file, so switching the mode never drops the list.

On first install, direct chat, group chat and slash commands default to allowlist mode, and an empty list denies all unauthorized requests. Bind the account in Settings first, then add authorized users and groups with pairing codes or manual OpenID entry. All three rosters (direct chat, group, commands) support **pairing codes**, **manual bulk-adding by OpenID**, and **copy/export**. OpenIDs are not QQ numbers or group numbers, so use a pairing code when an OpenID is unavailable.

- **Pairing code**: generate one in account settings and have the user send it to the bot in the matching chat. The same code admits multiple people; sending it in the wrong scene does not invalidate it.
- **Revocation**: after an identity is removed, pairing codes issued before the removal can no longer re-add it; re-authorization requires a fresh code.

The config API returns `config.accessRevision`; submit it together with `access` updates. If the roster or mode changed since your read, the update returns 409 instead of overwriting the newer grants.

### Proactive delivery (proactiveDelivery)

Turns triggered by QQ inbound always reply passively; service turns (e.g. schedules) are always pushed proactively. This only controls turns driven by non-QQ input (e.g. continuing a QQ session from the desktop):

| Config | Type | Default | Description |
|------|------|--------|------|
| `proactiveDelivery.externalTurns` | `off`/`c2c`/`all` | `c2c` | `off` never push; `c2c` push direct chats only; `all` push direct and group chats |

### Rich media (media)

| Config | Type | Default | Description |
|------|------|--------|------|
| `media.enabled` | boolean | `true` | Enable rich media understanding (image/video download + tool analysis) |
| `media.maxMB` | number | `200` | Max download size (MB) |
| `media.ttlHours` | number | `24` | Media lifetime (hours), 0 = never expire |

### Vision (vision)

| Config | Type | Default | Description |
|------|------|--------|------|
| `vision.enabled` | boolean | `false` | Enable vision (qqbot_describe_image tool) |
| `vision.provider` | string | - | Vision model provider (e.g. pi-ai) |
| `vision.model` | string | - | Vision model id (e.g. qwen-vl-max) |
| `vision.maxBytes` | number | `10MB` | Max image bytes |
| `vision.maxTokens` | number | `1024` | Max output tokens |
| `vision.timeoutMs` | number | `120000` | Vision call timeout (ms) |

### File sending (sendFile)

| Config | Type | Default | Description |
|------|------|--------|------|
| `sendFile.restrictPaths` | boolean | `true` | Enable path allowlist (media + cwd + extraRoots only) |
| `sendFile.extraRoots` | string[] | `[]` | Extra allowed root directories |

## Built-in Commands

| Command | Description |
|------|------|
| `/new` (aliases `/reset` `/clear`) | Start a new session (clear context) |
| `/compact` | Compact session history (replace old records with a summary) |
| `/unarchive` (alias `/restore`) | Unarchive the current session (archived sessions process no messages) |
| `/model` | View or switch model |
| `/preset` | View or switch agent preset (applies to new sessions) |
| `/stop` | Abort the current generation |
| `/bot-ping` | Network latency test (transport & processing time) |
| `/bot-version` | View version info |
| `/bot-status` | View current session status |
| `/bot-help` | View all commands |

## Session Routing

sessionKey: `qqbot:${appId}:${scope}:${peerId}`; a UUID session id is minted for new sessions and persisted to `model-prefs.json`, resuming by the persisted id after restarts; pre-0.6 sessions keep their originally derived ids.

Resolution strategy: in-process reuse → persisted resume → fresh create.

## Design Principles

- **Pure Cordis plugin** — follows the dsh "Plugins, not loop changes" principle
- **Declarative dependencies** — `inject = ['agents']`, no direct coupling to other plugins
- **Session isolation** — one independent Agent per QQ direct user / group
- **Preset support** — mount presets (toolkits, prompts, etc.) via the `agent-presets` service
- **Idle eviction** — idle Agents are disposed after timeout to prevent leaks (proactive push still resolves the peer from the session mapping)
- **Markdown output** — replies sent as Markdown with code-block/table-aware chunking
- **Image understanding** — supports `qqbot_describe_image` vision to analyze images sent by users
- **File sending** — supports `qqbot_send_file` to send local files to users (path allowlist enabled by default)
- **Question interaction** — supports `ask_user_question` with inline keyboard buttons (mutually exclusive) or numbered replies, one question at a time with timeout
- **Approval confirmation** — supports `approval/request` to ask for user confirmation on critical actions via allow/deny buttons

## Development checks

```sh
pnpm run typecheck:client
pnpm test
pnpm run build
```

## License

[MIT](./LICENSE)
