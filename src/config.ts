/**
 * dsh-im-qqbot 插件配置 Schema
 */
import Schema from '@deepseek-ai/schemastery';
import { MESSAGE_HANDLING_MODES, type MessageHandlingMode } from './shared/message-handling-mode.ts';

export interface AccessControlConfig {
  /** C2C 访问模式 */
  c2cMode: 'open' | 'allowlist' | 'disabled';
  /** C2C 白名单（user openid） */
  c2cAllow: string[];
  /** 群聊访问模式 */
  groupMode: 'open' | 'allowlist' | 'disabled';
  /** QQ 斜杠命令模式，缺省普通命令仅白名单发送者可用，个人资料自助命令除外 */
  commandMode?: 'open' | 'allowlist' | 'disabled';
  /** 群聊白名单（group openid） */
  groupAllow: string[];
}

export interface GateConfig {
  enabled: boolean;
  chance: number;
  minIntervalMs: number;
  maxPerHour: number;
  maxPerDay: number;
  debounceMs: number;
  backlogMax: number;
  backlogInvalid: boolean;
  invalid: {
    enabled: boolean;
    minLength: number;
    dropPureRepeat: boolean;
    dropPurePunctuation: boolean;
    dropFiller: boolean;
  };
  files: {
    requireAdminApproval: boolean;
    adminOpenids: string[];
    approvalKeywords: string[];
    approvalTtlMs: number;
    noticeCooldownMs: number;
  };
  skipMergedAttachments: boolean;
  botIds: string[];
}

export interface MemeConfig {
  enabled: boolean;
  packDir: string;
  chance: number;
  maxRecent: number;
}

export interface VoiceConfig {
  enabled: boolean;
  ttsBaseUrl: string;
  ttsApiKey: string;
  ttsProtocol: 'gptsovits' | 'openai' | 'fish-audio' | 'volcengine' | 'aliyun-token-plan';
  ttsProvider: 'custom' | 'gpt-sovits' | 'openai' | 'fish-audio' | 'volcengine' | 'volc-plan' | 'aliyun-token-plan';
  ttsModel: string;
  ttsVoice: string;
  ttsFormat: string;
  asrBaseUrl: string;
  asrApiKey: string;
  asrProvider: 'custom' | 'openai' | 'fish-audio' | 'volcengine' | 'volc-plan' | 'aliyun-token-plan';
  asrModel: string;
  autoSend: boolean;
  timeoutMs: number;
}

export interface DrawingConfig {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
  size: string;
  protocol: 'auto' | 'images' | 'chat';
  timeoutMs: number;
  characterPrompt: string;
  characterKeywords: string[];
}

export interface GreetingConfig {
  enabled: boolean;
  idleBaseMs: number;
  jitterRatio: number;
  quietStartHour: number;
  quietEndHour: number;
  maxPerNight: number;
  checkIntervalMs: number;
  tzOffsetHours: number;
  greetings: string[];
}

export interface GroupMemoryConfig {
  /** 是否启用群记忆 */
  enabled: boolean;
  /** 记忆提取提供方，留空跟随该群的实际模型提供方 */
  extractionProvider: string;
  /** 记忆提取模型，留空跟随该群的实际模型 */
  extractionModel: string;
  /** 待整理消息达到此条数时立即触发整理（默认10000） */
  maxMessages: number;
  /** 缓冲消息最大字节数（默认50MB） */
  maxBytes: number;
  /** 定时刷新间隔（毫秒，默认15分钟） */
  flushIntervalMs: number;
}

export interface MediaConfig {
  /** 是否启用富媒体理解（图片/视频下载 + 工具分析） */
  enabled: boolean;
  /** 富媒体下载大小上限（MB），默认 200 */
  maxMB: number;
  /** 富媒体存活时长（小时，TTL），默认 24，0 = 永不过期 */
  ttlHours: number;
}

export interface VisionConfig {
  /** 是否启用视觉理解（qqbot_describe_image 工具） */
  enabled: boolean;
  /** 视觉模型 provider（dsh 注册的 llm adapter，如 pi-ai） */
  provider: string;
  /** 视觉模型 id（如 qwen-vl-max） */
  model: string;
  /** 默认描述 prompt（调用未显式指定时使用） */
  defaultPrompt: string;
  /** 图片字节上限，默认 10MB */
  maxBytes: number;
  /** 输出 token 上限 */
  maxTokens: number;
  /** 视觉调用超时(ms) */
  timeoutMs: number;
}

/** 附件发送配置（qqbot_send_file 工具与 present 交付物投递共用） */
export interface SendFileConfig {
  /** 是否启用路径白名单（默认 true，仅允许 media + cwd + extraRoots；关闭则任意路径） */
  restrictPaths: boolean;
  /** 额外允许访问的根目录（media 和 agent cwd 始终默认允许） */
  extraRoots: string[];
  /** 是否把 present 声明的交付文件在轮末发送到当前会话 */
  sendPresentedFiles: boolean;
  /** 单轮最多投递的交付文件数 */
  maxFiles: number;
}

/**
 * 会话忙时新消息的处理方式（定义与枚举单一来源见 shared/message-handling-mode.ts）。
 */
export type { MessageHandlingMode } from './shared/message-handling-mode.ts';

/**
 * 非 QQ 读者输入（如桌面端续聊 QQ 会话）的回合是否主动推送到 QQ。
 * - off：不推送，回复只留在发起的界面；
 * - c2c：只推送私聊会话（默认，避免桌面上的私人操作出现在群里）；
 * - all：私聊和群聊都推送。
 */
export type ExternalTurnDelivery = 'off' | 'c2c' | 'all';

/** 主动推送策略（定时任务等服务回合始终主动推送） */
export interface ProactiveDeliveryConfig {
  externalTurns: ExternalTurnDelivery;
}

export interface ImQQBotConfig {
  /** QQ Bot AppID */
  appId: string;
  /** QQ Bot AppSecret */
  appSecret: string;
  /** dsh LLM 提供商名称 */
  provider?: string;
  /** 模型名称 */
  model?: string;
  /** 私聊范围默认模型，为空时跟随基础模型 */
  directModel?: string;
  /** 私聊范围默认模型提供方 */
  directProvider?: string;
  /** 群聊范围默认模型，为空时跟随基础模型 */
  groupModel?: string;
  /** 群聊范围默认模型提供方 */
  groupProvider?: string;
  /** Agent preset id */
  preset?: string;
  groupPreset?: string;
  /** Agent 工作目录（缺省 ~/.dsh-qqbot/workspace，不随宿主进程 cwd） */
  cwd?: string;
  /** 是否启用群消息 @mention 门控 */
  requireMention: boolean;
  /** 可供私聊和群聊选择的人设条目 */
  personas: PersonaConfig[];
  /** 私聊当前选用的人设 ID，空字符串表示不使用人设 */
  directPersonaId: string;
  /** 群聊当前选用的人设 ID，空字符串表示不使用人设 */
  groupPersonaId: string;
  /** 单条消息最大长度（QQ 限制约 5000 字符） */
  textChunkLimit: number;
  /** 是否启用流式输出（群聊始终不启用） */
  streaming: boolean;
  /** 每会话最大闲置时长(ms)，超时自动回收；<=0 表示不回收 */
  sessionIdleTimeout: number;
  /** 并发队列最大长度（queue 模式：忙时缓冲合并的上限） */
  maxQueue: number;
  /** 消息处理方式：排队（当前任务结束后处理新消息）／插话（补充到当前任务） */
  messageHandlingMode: MessageHandlingMode;
  /** 处理超时(ms)，超时中断当前 turn；<=0 表示不超时 */
  processingTimeoutMs: number;
  /** 待答问题超时(ms)，超时自动拒绝并提示（ask_user_question） */
  askTimeoutMs: number;
  /** 群历史缓冲条数 */
  historyLimit: number;
  /** 访问控制 */
  access: AccessControlConfig;
  /** 是否展示工具调用成功结果（工具错误始终展示） */
  showToolResults: boolean;
  /** 调试模式 */
  debug: boolean;
  /** 富媒体理解（图片/视频） */
  media: MediaConfig;
  /** 视觉理解（qqbot_describe_image 工具，走 dsh llm + attachments） */
  vision: VisionConfig;
  /** 附件发送（qqbot_send_file 工具与交付物投递共用） */
  sendFile: SendFileConfig;
  /** 主动推送策略 */
  proactiveDelivery: ProactiveDeliveryConfig;
  /** 群聊频控、附件审批与未命中 @ 时的消息策略 */
  gate: GateConfig;
  /** 表情包图库配置 */
  meme: MemeConfig;
  /** TTS / ASR 外接服务配置 */
  voice: VoiceConfig;
  /** 图片生成服务配置 */
  drawing: DrawingConfig;
  /** 私聊主动问候配置 */
  greeting: GreetingConfig;
  /** 群记忆配置 */
  groupMemory: GroupMemoryConfig;
}

export interface PersonaConfig {
  id: string;
  name: string;
  content: string;
}

export const GateConfigSchema: Schema<GateConfig> = Schema.object({
  enabled: Schema.boolean().default(true),
  chance: Schema.number().min(0).max(1).default(0.25),
  minIntervalMs: Schema.number().min(0).max(86_400_000).default(0),
  maxPerHour: Schema.number().min(0).max(10_000).default(0),
  maxPerDay: Schema.number().min(0).max(100_000).default(0),
  debounceMs: Schema.number().min(5_000).max(3_600_000).default(30_000),
  backlogMax: Schema.number().min(0).max(1000).default(30),
  backlogInvalid: Schema.boolean().default(false),
  invalid: Schema.object({
    enabled: Schema.boolean().default(true),
    minLength: Schema.number().min(0).max(1000).default(2),
    dropPureRepeat: Schema.boolean().default(true),
    dropPurePunctuation: Schema.boolean().default(true),
    dropFiller: Schema.boolean().default(true),
  }).default({ enabled: true, minLength: 2, dropPureRepeat: true, dropPurePunctuation: true, dropFiller: true }),
  files: Schema.object({
    requireAdminApproval: Schema.boolean().default(true),
    adminOpenids: Schema.array(Schema.string()).default([]),
    approvalKeywords: Schema.array(Schema.string()).default(['同意', '允许', '可以读', '读吧', '批准', '看吧']),
    approvalTtlMs: Schema.number().min(1_000).max(86_400_000).default(600_000),
    noticeCooldownMs: Schema.number().min(0).max(86_400_000).default(300_000),
  }).default({
    requireAdminApproval: true,
    adminOpenids: [],
    approvalKeywords: ['同意', '允许', '可以读', '读吧', '批准', '看吧'],
    approvalTtlMs: 600_000,
    noticeCooldownMs: 300_000,
  }),
  skipMergedAttachments: Schema.boolean().default(true),
  botIds: Schema.array(Schema.string()).default([]),
}).default({
  enabled: true,
  chance: 0.25,
  minIntervalMs: 0,
  maxPerHour: 0,
  maxPerDay: 0,
  debounceMs: 30_000,
  backlogMax: 30,
  backlogInvalid: false,
  invalid: { enabled: true, minLength: 2, dropPureRepeat: true, dropPurePunctuation: true, dropFiller: true },
  files: {
    requireAdminApproval: true,
    adminOpenids: [],
    approvalKeywords: ['同意', '允许', '可以读', '读吧', '批准', '看吧'],
    approvalTtlMs: 600_000,
    noticeCooldownMs: 300_000,
  },
  skipMergedAttachments: true,
  botIds: [],
});

export const MemeConfigSchema: Schema<MemeConfig> = Schema.object({
  enabled: Schema.boolean().default(true),
  packDir: Schema.string().default(''),
  chance: Schema.number().min(0).max(1).default(0.6),
  maxRecent: Schema.number().min(0).max(100).default(3),
}).default({ enabled: true, packDir: '', chance: 0.6, maxRecent: 3 });

export const VoiceConfigSchema: Schema<VoiceConfig> = Schema.object({
  enabled: Schema.boolean().default(true),
  ttsBaseUrl: Schema.string().default(''),
  ttsApiKey: Schema.string().default(''),
  ttsProtocol: Schema.union(['gptsovits', 'openai', 'fish-audio', 'volcengine', 'aliyun-token-plan']).default('gptsovits'),
  ttsProvider: Schema.union(['custom', 'gpt-sovits', 'openai', 'fish-audio', 'volcengine', 'volc-plan', 'aliyun-token-plan']).default('custom'),
  ttsModel: Schema.string().default(''),
  ttsVoice: Schema.string().default('default'),
  ttsFormat: Schema.string().default('wav'),
  asrBaseUrl: Schema.string().default(''),
  asrApiKey: Schema.string().default(''),
  asrProvider: Schema.union(['custom', 'openai', 'fish-audio', 'volcengine', 'volc-plan', 'aliyun-token-plan']).default('custom'),
  asrModel: Schema.string().default('whisper-large-v3-turbo'),
  autoSend: Schema.boolean().default(true),
  timeoutMs: Schema.number().min(3_000).max(600_000).default(120_000),
}).default({
  enabled: true,
  ttsBaseUrl: '',
  ttsApiKey: '',
  ttsProtocol: 'gptsovits',
  ttsProvider: 'custom',
  ttsModel: '',
  ttsVoice: 'default',
  ttsFormat: 'wav',
  asrBaseUrl: '',
  asrApiKey: '',
  asrProvider: 'custom',
  asrModel: 'whisper-large-v3-turbo',
  autoSend: true,
  timeoutMs: 120_000,
});

const DEFAULT_CHARACTER_PROMPT = '拟人化的虎鲸少女：人类少女的面容与身型，深海蓝／宝蓝色长卷发，蓝色大眼睛、眼尾微微下垂，头顶一根呆毛；一对鲸鱼鳍造型的兽耳，身后拖着宽大的深蓝色鲸鱼尾巴；穿藏青色日系女仆裙、纯白围裙、白色蕾丝发带，领口黑色蝴蝶结，围裙裙摆绣小鲸鱼。二次元插画，柔和水彩质感。必须是正常比例的人类少女五官，不要兽头、不要怪物化、不要鱼眼。';

export const DrawingConfigSchema: Schema<DrawingConfig> = Schema.object({
  enabled: Schema.boolean().default(true),
  baseUrl: Schema.string().default(''),
  apiKey: Schema.string().default(''),
  model: Schema.string().default(''),
  size: Schema.string().default('1024x1024'),
  protocol: Schema.union(['auto', 'images', 'chat']).default('auto'),
  timeoutMs: Schema.number().min(3_000).max(600_000).default(300_000),
  characterPrompt: Schema.string().default(DEFAULT_CHARACTER_PROMPT),
  characterKeywords: Schema.array(Schema.string()).default(['蓝汐', '自拍', '头像', '女仆', '虎鲸', '本人']),
}).default({
  enabled: true,
  baseUrl: '',
  apiKey: '',
  model: '',
  size: '1024x1024',
  protocol: 'auto',
  timeoutMs: 300_000,
  characterPrompt: DEFAULT_CHARACTER_PROMPT,
  characterKeywords: ['蓝汐', '自拍', '头像', '女仆', '虎鲸', '本人'],
});

export const GreetingConfigSchema: Schema<GreetingConfig> = Schema.object({
  enabled: Schema.boolean().default(true),
  idleBaseMs: Schema.number().min(60_000).max(604_800_000).default(7_200_000),
  jitterRatio: Schema.number().min(0).max(1).default(0.4),
  quietStartHour: Schema.number().min(0).max(23).default(22),
  quietEndHour: Schema.number().min(0).max(23).default(8),
  maxPerNight: Schema.number().min(0).max(50).default(3),
  checkIntervalMs: Schema.number().min(30_000).max(86_400_000).default(300_000),
  tzOffsetHours: Schema.number().min(-12).max(14).default(8),
  greetings: Schema.array(Schema.string()).default([]),
}).default({
  enabled: true,
  idleBaseMs: 7_200_000,
  jitterRatio: 0.4,
  quietStartHour: 22,
  quietEndHour: 8,
  maxPerNight: 3,
  checkIntervalMs: 300_000,
  tzOffsetHours: 8,
  greetings: [],
});

export const GroupMemoryConfigSchema: Schema<GroupMemoryConfig> = Schema.object({
  enabled: Schema.boolean().default(false).description('是否启用群记忆'),
  extractionProvider: Schema.string().default('').description('记忆提取模型提供方，留空跟随群聊'),
  extractionModel: Schema.string().default('').description('记忆提取模型，留空跟随群聊'),
  maxMessages: Schema.number().min(100).max(100_000).default(10_000).description('立即整理条数阈值'),
  maxBytes: Schema.number().min(1_000_000).max(500_000_000).default(50_000_000).description('缓冲消息最大字节数（字节）'),
  flushIntervalMs: Schema.number().min(60_000).max(3_600_000).default(900_000).description('定时刷新间隔（毫秒）'),
}).default({
  enabled: false,
  extractionProvider: '',
  extractionModel: '',
  maxMessages: 10_000,
  maxBytes: 50_000_000,
  flushIntervalMs: 900_000,
}).description('群记忆配置');

/** 访问控制子 Schema（独立导出：config 路由的服务端校验复用） */
export const AccessControlSchema: Schema<AccessControlConfig> = Schema.object({
  c2cMode: Schema.union(['open', 'allowlist', 'disabled']).default('allowlist').description('C2C访问模式（默认白名单）'),
  commandMode: Schema.union(['open', 'allowlist', 'disabled']).default('allowlist').description('斜杠命令模式（所有人／白名单／关闭，默认白名单；私聊用户可用 /bot-profile 自助管理个人资料）'),
  c2cAllow: Schema.array(Schema.string()).default([]).description('C2C白名单（QQ OpenID）'),
  groupMode: Schema.union(['open', 'allowlist', 'disabled']).default('allowlist').description('群聊访问模式（默认白名单）'),
  groupAllow: Schema.array(Schema.string()).default([]).description('群聊白名单（群 OpenID）'),
});

export const ConfigSchema: Schema<ImQQBotConfig> = Schema.object({
  appId: Schema.string().default('').description('QQ 机器人 AppID'),
  appSecret: Schema.string().default('').description('QQ 机器人 AppSecret'),
  provider: Schema.string().description('LLM provider name'),
  model: Schema.string().description('Model name'),
  directProvider: Schema.string().description('Direct-message model provider'),
  directModel: Schema.string().description('Direct-message model'),
  groupProvider: Schema.string().description('Group-chat model provider'),
  groupModel: Schema.string().description('Group-chat model'),
  preset: Schema.string().description('Agent preset id'),
  groupPreset: Schema.string().description('Group agent preset (default: qqbot-suite-group-safe)'),
  cwd: Schema.string().description('Agent working directory (default ~/.dsh-qqbot/workspace)'),
  requireMention: Schema.boolean().default(true).description('群聊是否需要@bot触发'),
  personas: Schema.array(Schema.object({
    id: Schema.string().min(1).max(64),
    name: Schema.string().min(1).max(80),
    content: Schema.string().max(20_000),
  })).max(50).default([]).description('可供私聊和群聊选择的人设库'),
  directPersonaId: Schema.string().default('').description('私聊当前选用的人设 ID，留空表示不使用'),
  groupPersonaId: Schema.string().default('').description('群聊当前选用的人设 ID，留空表示不使用'),
  textChunkLimit: Schema.number().default(4500).description('单条消息最大字符数'),
  streaming: Schema.boolean().default(true).description('是否启用流式输出（群聊始终不启用）'),
  sessionIdleTimeout: Schema.number().default(30 * 60 * 1000).description('会话闲置超时(ms)，<=0 不回收'),
  maxQueue: Schema.number().default(20).description('并发队列最大长度'),
  messageHandlingMode: Schema.union(MESSAGE_HANDLING_MODES).default('queue')
    .description('消息处理方式：排队=当前任务结束后处理新消息，插话=新消息补充到当前任务'),
  processingTimeoutMs: Schema.number().default(30 * 60 * 1000).description('处理超时(ms)，超时中断当前 turn；<=0 不超时'),
  askTimeoutMs: Schema.number().default(5 * 60 * 1000).description('待答问题超时(ms)，超时自动拒绝并提示'),
  historyLimit: Schema.number().default(10).description('群历史缓冲条数'),
  access: AccessControlSchema.default({
    c2cMode: 'allowlist',
    c2cAllow: [],
    groupMode: 'allowlist',
    groupAllow: [],
    commandMode: 'allowlist',
  }).description('访问控制'),
  showToolResults: Schema.boolean().default(false).description('是否展示工具调用成功结果（错误始终展示）'),
  debug: Schema.boolean().default(false),
  media: Schema.object({
    enabled: Schema.boolean().default(true).description('是否启用富媒体理解（图片/视频下载 + 工具分析）'),
    maxMB: Schema.number().default(200).description('富媒体下载大小上限(MB)'),
    ttlHours: Schema.number().default(24).description('富媒体存活时长(小时)，0=永不过期'),
  }).default({
    enabled: true,
    maxMB: 200,
    ttlHours: 24,
  }).description('富媒体理解配置'),
  vision: Schema.object({
    enabled: Schema.boolean().default(false).description('是否启用视觉理解（qqbot_describe_image 工具）'),
    provider: Schema.string().default('').description('视觉模型 provider（dsh 注册的 llm adapter，如 pi-ai）'),
    model: Schema.string().default('').description('视觉模型 id（如 qwen-vl-max）'),
    defaultPrompt: Schema.string().default('Describe this image in detail.').description('默认描述 prompt'),
    maxBytes: Schema.number().default(10 * 1024 * 1024).description('图片字节上限'),
    maxTokens: Schema.number().default(1024).description('输出 token 上限'),
    timeoutMs: Schema.number().default(120000).description('视觉调用超时(ms)'),
  }).default({
    enabled: false,
    provider: '',
    model: '',
    defaultPrompt: 'Describe this image in detail.',
    maxBytes: 10 * 1024 * 1024,
    maxTokens: 1024,
    timeoutMs: 120000,
  }).description('视觉理解配置'),
  sendFile: Schema.object({
    restrictPaths: Schema.boolean().default(true).description('是否启用路径白名单（默认 true，仅允许 media + cwd + extraRoots）'),
    extraRoots: Schema.array(Schema.string()).default([]).description('额外允许访问的根目录'),
    sendPresentedFiles: Schema.boolean().default(true).description('是否将 present 声明的交付文件发送到当前会话'),
    maxFiles: Schema.number().default(4).description('单轮最多投递的交付文件数'),
  }).default({
    restrictPaths: true,
    extraRoots: [],
    sendPresentedFiles: true,
    maxFiles: 4,
  }).description('附件发送配置'),
  proactiveDelivery: Schema.object({
    externalTurns: Schema.union(['off', 'c2c', 'all']).default('c2c')
      .description('非 QQ 输入（如桌面续聊）的回合是否推送到 QQ：off=不推送，c2c=仅私聊，all=私聊和群聊'),
  }).default({
    externalTurns: 'c2c',
  }).description('主动推送策略（定时任务等服务回合始终推送）'),
  gate: GateConfigSchema,
  meme: MemeConfigSchema,
  voice: VoiceConfigSchema,
  drawing: DrawingConfigSchema,
  greeting: GreetingConfigSchema,
  groupMemory: GroupMemoryConfigSchema,
});
