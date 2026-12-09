/**
 * 配置端点 RPC 处理器 — /api/dsh-qqbot/config
 *
 * 已绑定态的配置页数据面：
 * - config.get / config.set：配置回显与白名单写入（账号一致性 + 授权版本校验）
 * - commands.list：斜杠命令清单（供权限 UI 展示）
 * - model.options / model.list：模型提供方、模型、Agent 预设候选
 *
 * 经宿主 Connection 共享通道调用（rpc-carrier.ts 注册）：来源围栏与浏览器
 * 认证由宿主在 handler 之前施加，本模块只做授权后的业务校验。
 */
import type { Logger } from '../types.ts';
import { isAbsolute } from 'node:path';
import type { RpcMethodHandler, RpcResult } from '../rpc-carrier.ts';
import { rpcFailure, rpcOk } from '../rpc-carrier.ts';
import {
  updateProfileConfig,
  readProfileAccessSnapshot,
  AccessConfigConflict,
} from '../setup/persist.ts';
import { getProfileDir } from '../shared/index.ts';
import {
  AccessControlSchema,
  DrawingConfigSchema,
  GateConfigSchema,
  GreetingConfigSchema,
  MemeConfigSchema,
  type PersonaConfig,
  VoiceConfigSchema,
} from '../config.ts';
import { CONFIG_METHODS, RPC_ERROR_CODES } from '../shared/rpc-protocol.ts';
import { prepareExtraRoots, type HostPathStyle } from '../shared/extra-roots.ts';
import { MESSAGE_HANDLING_MODES, type MessageHandlingMode } from '../shared/message-handling-mode.ts';
import type { ModelOptionsProvider } from './model-options.ts';
import type { MemeLibraryProvider } from './meme-library.ts';

/** 配置端点的行为注入 */
export interface ConfigRpcOptions {
  /** 当前生效配置（apply 时 loader 合并值，含默认值填充），config.get 回显用 */
  currentConfig?: () => Record<string, unknown>;
  /** 已绑定账号的脱敏 appId；null 表示未绑定 */
  boundAppId?: () => string | null;
  /** 斜杠命令清单（未绑定态注入空数组） */
  commands?: () => unknown;
  /** 模型/预设候选；缺省时各方法返回空列表（设置页降级为文本输入） */
  modelOptions?: ModelOptionsProvider;
  /** Optional DSH package-manager integration used for the meme dependency. */
  memeLibrary?: MemeLibraryProvider;
  openMemoryFolder?: (appId: string) => Promise<void>;
  /** 配置写入处理（默认：最小合并写入 profile patch） */
  onUpdateConfig?: (config: Record<string, unknown>) => boolean;
}

/** 白名单键的子 Schema（服务端校验：客户端校验仅为体验） */
const HOST_PATH_STYLE: HostPathStyle = process.platform === 'win32' ? 'windows' : 'posix';

const EDITABLE_CONFIG_SCHEMAS: Record<string, (value: unknown, previous?: unknown) => unknown> = {
  requireMention: (v) => booleanSchema(v, 'requireMention'),
  streaming: (v) => booleanSchema(v, 'streaming'),
  showToolResults: (v) => booleanSchema(v, 'showToolResults'),
  debug: (v) => booleanSchema(v, 'debug'),
  provider: stringSchema('provider'),
  model: stringSchema('model'),
  preset: stringSchema('preset'),
  groupPreset: stringSchema('groupPreset'),
  directProvider: stringSchema('directProvider'),
  directModel: stringSchema('directModel'),
  groupProvider: stringSchema('groupProvider'),
  groupModel: stringSchema('groupModel'),

  personas: personasSchema,
  directPersonaId: (v) => personaIdSchema(v, 'directPersonaId'),
  groupPersonaId: (v) => personaIdSchema(v, 'groupPersonaId'),
  messageHandlingMode: messageHandlingModeSchema,
  access: (v) => AccessControlSchema(v as never),
  cwd: cwdSchema,
  gate: (v) => GateConfigSchema(v as never),
  meme: (v) => MemeConfigSchema(v as never),
  voice: (v) => VoiceConfigSchema(v as never),
  drawing: (v) => DrawingConfigSchema(v as never),
  greeting: (v) => GreetingConfigSchema(v as never),
  groupMemory: (v) => objectConfig(v, 'groupMemory', {
    enabled: (value) => booleanSchema(value, 'groupMemory.enabled'),
    extractionProvider: stringSchema('groupMemory.extractionProvider'),
    extractionModel: stringSchema('groupMemory.extractionModel'),
    maxMessages: (value) => boundedNumber(value, 'groupMemory.maxMessages', 100, 100_000),
    maxBytes: (value) => boundedNumber(value, 'groupMemory.maxBytes', 1_000_000, 500_000_000),
    flushIntervalMs: (value) => boundedNumber(value, 'groupMemory.flushIntervalMs', 60_000, 3_600_000),
  }),
  textChunkLimit: (v) => boundedNumber(v, 'textChunkLimit', 1, 5000),
  sessionIdleTimeout: (v) => boundedNumber(v, 'sessionIdleTimeout', 0, Number.MAX_SAFE_INTEGER),
  maxQueue: (v) => boundedNumber(v, 'maxQueue', 0, 200),
  processingTimeoutMs: (v) => boundedNumber(v, 'processingTimeoutMs', 0, Number.MAX_SAFE_INTEGER),
  askTimeoutMs: (v) => boundedNumber(v, 'askTimeoutMs', 0, Number.MAX_SAFE_INTEGER),
  historyLimit: (v) => boundedNumber(v, 'historyLimit', 0, 1000),
  media: (v) => objectConfig(v, 'media', {
    enabled: (value) => booleanSchema(value, 'media.enabled'),
    maxMB: (value) => boundedNumber(value, 'media.maxMB', 1, 2_048),
    ttlHours: (value) => boundedNumber(value, 'media.ttlHours', 0, 8_760),
  }),
  vision: (v) => objectConfig(v, 'vision', {
    enabled: (value) => booleanSchema(value, 'vision.enabled'),
    provider: stringSchema('vision.provider'),
    model: stringSchema('vision.model'),
    defaultPrompt: stringSchema('vision.defaultPrompt'),
    maxBytes: (value) => boundedNumber(value, 'vision.maxBytes', 1_024, 100 * 1024 * 1024),
    maxTokens: (value) => boundedNumber(value, 'vision.maxTokens', 1, 32_768),
    timeoutMs: (value) => boundedNumber(value, 'vision.timeoutMs', 1_000, 600_000),
  }),
  sendFile: (v, previous) => objectConfig(v, 'sendFile', {
    restrictPaths: (value) => booleanSchema(value, 'sendFile.restrictPaths'),
    extraRoots: (value) => extraRootsSchema(value, isRecord(previous) ? previous.extraRoots : undefined),
    sendPresentedFiles: (value) => booleanSchema(value, 'sendFile.sendPresentedFiles'),
    maxFiles: (value) => boundedNumber(value, 'sendFile.maxFiles', 0, 50),
  }),
  proactiveDelivery: (v) => objectConfig(v, 'proactiveDelivery', {
    externalTurns: (value) => {
      if (typeof value !== 'string' || !['off', 'c2c', 'all'].includes(value)) throw new TypeError('proactiveDelivery.externalTurns 必须是 off、c2c 或 all');
      return value;
    },
  }),
};

function boundedNumber(value: unknown, name: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) throw new TypeError(`${name} 必须在 ${min}~${max} 范围内`);
  return value;
}

function extraRootsSchema(value: unknown, previous: unknown): string[] {
  if (!Array.isArray(value) || !value.every((entry) => typeof entry === 'string')) {
    throw new TypeError('sendFile.extraRoots 必须是字符串数组');
  }
  const result = prepareExtraRoots(value, Array.isArray(previous) ? previous : [], HOST_PATH_STYLE);
  if (result.error) throw new TypeError(`sendFile.extraRoots ${result.error}`);
  return result.roots;
}

function objectConfig(value: unknown, name: string, validators: Record<string, (entry: unknown, fieldName: string) => unknown>): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${name} 必须是对象`);
  const source = value as Record<string, unknown>;
  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(source)) {
    const check = validators[key];
    if (!Object.hasOwn(validators, key) || !check) throw new TypeError(`不支持的字段: ${name}.${key}`);
    output[key] = check(entry, `${name}.${key}`);
  }
  return output;
}

function messageHandlingModeSchema(value: unknown): MessageHandlingMode {
  if (typeof value !== 'string' || !MESSAGE_HANDLING_MODES.includes(value as MessageHandlingMode)) {
    throw new TypeError(`messageHandlingMode 必须是 ${MESSAGE_HANDLING_MODES.join(' 或 ')}`);
  }
  return value as MessageHandlingMode;
}

/**
 * cwd 校验：空串表示默认目录；其余必须是绝对路径，或以 `~` / `~/` 开头（使用时展开为家目录）。
 * 相对路径会落在宿主进程的启动目录下，难以预期，故拒绝。
 * 含控制字符的路径能通过路径校验，但创建目录时会失败，导致后续会话都无法建立，故一并拒绝。
 */
function cwdSchema(value: unknown): string {
  if (typeof value !== 'string') throw new TypeError('cwd 必须是字符串');
  const cwd = value.trim();
  if (cwd.length > 4096) throw new TypeError('cwd 过长');
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(cwd)) throw new TypeError('cwd 不能包含控制字符');
  if (cwd === '' || cwd === '~' || cwd.startsWith('~/') || isAbsolute(cwd)) return cwd;
  throw new TypeError('cwd 必须是绝对路径或以 ~ 开头');
}

function booleanSchema(value: unknown, name: string): boolean {
  if (typeof value !== 'boolean') throw new TypeError(`${name} 必须是布尔值`);
  return value;
}

function personaIdSchema(value: unknown, name: string): string {
  if (typeof value !== 'string' || value.length > 64 || value !== value.trim()) throw new TypeError(`${name} 必须是最多 64 个字符的字符串`);
  return value;
}

function personasSchema(value: unknown): PersonaConfig[] {
  if (!Array.isArray(value) || value.length > 50) throw new TypeError('personas 必须是最多 50 项的人设数组');
  const ids = new Set<string>();
  const names = new Set<string>();
  const personas = value.map((entry, index) => {
    if (!isRecord(entry)) throw new TypeError(`personas[${index}] 必须是对象`);
    const { id, name, content } = entry;
    if (typeof id !== 'string' || id.trim().length === 0 || id !== id.trim() || id.length > 64) throw new TypeError(`personas[${index}].id 必须是 1~64 个非空字符`);
    if (ids.has(id)) throw new TypeError(`人设 ID 重复: ${id}`);
    ids.add(id);
    if (typeof name !== 'string' || name.trim().length === 0 || name.trim().length > 80) throw new TypeError(`personas[${index}].name 必须是 1~80 个字符`);
    const trimmedName = name.trim();
    if (names.has(trimmedName)) throw new TypeError(`人设名称重复: ${trimmedName}`);
    names.add(trimmedName);
    if (typeof content !== 'string' || content.length > 20_000) throw new TypeError(`personas[${index}].content 不能超过 20000 个字符`);
    if (Object.keys(entry).some(key => !['id', 'name', 'content'].includes(key))) throw new TypeError(`personas[${index}] 包含不支持的字段`);
    return { id, name: trimmedName, content };
  });
  return personas;
}

function stringSchema(name: string): (value: unknown) => unknown {
  return (value) => {
    if (typeof value !== 'string') throw new TypeError(`${name} 必须是字符串`);
    if (value.length > 20000) throw new TypeError(`${name} 过长`);
    return value;
  };
}

/**
 * 创建配置端点的方法处理器（bootstrap / setup 经 registerPluginRpc 注册）。
 *
 * @param logger - 日志
 * @param options - 行为注入（配置回显/写入、命令清单、模型候选）
 */
export function createConfigRpcHandler(logger: Logger, options: ConfigRpcOptions = {}): RpcMethodHandler {
  return async (method, payload): Promise<RpcResult> => {
    switch (method) {
      case CONFIG_METHODS.configGet:
        return handleConfigGet(options);
      case CONFIG_METHODS.configSet:
        return handleConfigSet(payload, options, logger);
      case CONFIG_METHODS.memoryFolderOpen: {
        const appId = options.boundAppId?.();
        if (!appId || !options.openMemoryFolder) return rpcFailure('memory/unavailable', '当前无法打开记忆文件夹，请确认插件已绑定。');
        try {
          logger.info('[group-memory] opening Markdown memory folder');
          await options.openMemoryFolder(appId);
          logger.info('[group-memory] memory folder handed to system file manager');
          return rpcOk({ opened: true });
        } catch (error) {
          logger.warn(`[group-memory] memory folder open failed: ${error instanceof Error ? error.message : String(error)}`);
          return rpcFailure('memory/open-failed', `打开记忆文件夹失败：${error instanceof Error ? error.message : String(error)}`);
        }
      }
      case CONFIG_METHODS.commands:
        return rpcOk({ commands: options.commands?.() ?? [] });
      case CONFIG_METHODS.modelOptions:
        return rpcOk({
          providers: options.modelOptions?.providers() ?? [],
          presets: options.modelOptions === undefined ? [] : await options.modelOptions.presets(),
        });
      case CONFIG_METHODS.modelCatalog: {
        const modelOptions = options.modelOptions;
        if (modelOptions === undefined) return rpcOk({ providers: [] });
        // 一次 RPC 聚合全部提供方：逐组 fail-soft，单个失败只缺该组
        const providers = modelOptions.providers();
        const catalog = await Promise.all(providers.map(async provider => ({
          id: provider.id,
          name: provider.name,
          models: await modelOptions.models(provider.id).catch(() => []),
        })));
        return rpcOk({ providers: catalog });
      }
      case CONFIG_METHODS.memeStatus:
        return rpcOk({ status: await options.memeLibrary?.status(
          typeof payload.packDir === 'string' ? payload.packDir : '',
        ) ?? {
          installed: false, canInstall: false, packDir: '', imageCount: 0,
          message: '无法检测 dsh-meme，请在 DSH 插件页确认安装状态。',
        } });
      case CONFIG_METHODS.memePrepare:
        if (!options.memeLibrary) return rpcFailure('meme/unavailable', '当前 DSH 运行时不支持插件安装服务，请在 DSH 插件页安装 dsh-meme。');
        try {
          return rpcOk({ status: await options.memeLibrary.prepare(
            typeof payload.packDir === 'string' ? payload.packDir : '',
          ) });
        } catch (error) {
          return rpcFailure('meme/prepare-failed', error instanceof Error ? error.message : String(error));
        }
      default:
        return rpcFailure(RPC_ERROR_CODES.unknownMethod, `未知方法: ${method}`);
    }
  };
}

/**
 * 配置回显：当前生效配置（appSecret 剔除）。
 */
function handleConfigGet(options: ConfigRpcOptions): RpcResult {
  const current = options.currentConfig?.() ?? {};
  // Never return secrets or configuration belonging to the retired memory backend.
  const { appId: _rawId, appSecret: _s, memory: _retired, ...safe } = current;
  const safeVoice = safe.voice === undefined ? undefined : (() => {
    const { ttsApiKey, asrApiKey, ...voice } = safe.voice as Record<string, unknown>;
    return { ...voice, ttsApiKeyConfigured: typeof ttsApiKey === 'string' && ttsApiKey !== '', asrApiKeyConfigured: typeof asrApiKey === 'string' && asrApiKey !== '' };
  })();
  const safeDrawing = safe.drawing === undefined ? undefined : (() => {
    const { apiKey, ...drawing } = safe.drawing as Record<string, unknown>;
    return { ...drawing, apiKeyConfigured: typeof apiKey === 'string' && apiKey !== '' };
  })();
  try {
    const expectedAppId = options.boundAppId?.() ?? (typeof current.appId === 'string' ? current.appId : undefined);
    const { access, appId, revision } = readProfileAccessSnapshot(current.access, getProfileDir() ?? undefined, expectedAppId);
    return rpcOk({ config: {
      ...safe,
      personas: Array.isArray(safe.personas) ? safe.personas : [],
      directPersonaId: typeof safe.directPersonaId === 'string' ? safe.directPersonaId : '',
      groupPersonaId: typeof safe.groupPersonaId === 'string' ? safe.groupPersonaId : '',
      hostPathStyle: HOST_PATH_STYLE,
      ...(safeVoice === undefined ? {} : { voice: safeVoice }),
      ...(safeDrawing === undefined ? {} : { drawing: safeDrawing }),
      ...(appId ? { appId } : {}),
      access,
      accessRevision: revision,
    } });
  } catch (error) {
    return rpcFailure('config/unreadable', error instanceof AccessConfigConflict ? error.message : '无法读取访问设置，请检查 profile 配置文件。');
  }
}

/**
 * 配置写入：白名单 + 子 Schema 校验 → 最小写入 profile patch → HMR 重载。
 */
function handleConfigSet(payload: Record<string, unknown>, options: ConfigRpcOptions, logger: Logger): RpcResult {
  if (payload.expectedAppId !== null && (
    typeof payload.expectedAppId !== 'string'
    || payload.expectedAppId.length === 0
    || payload.expectedAppId.length > 128
  )) {
    return rpcFailure('config/invalid', '配置保存必须携带预期账号，请刷新配置后重试。');
  }
  // 白名单与凭据字段拦截
  for (const key of Object.keys(payload)) {
    if (key !== 'accessRevision' && key !== 'expectedAppId' && !Object.hasOwn(EDITABLE_CONFIG_SCHEMAS, key)) {
      const reason = key === 'appId' || key === 'appSecret' ? '凭据请使用绑定/更换/解绑功能' : '不支持的字段';
      return rpcFailure('config/invalid', `${reason}: ${key}`);
    }
  }

  const current = options.currentConfig?.() ?? {};

  // 逐键 Schema 校验（非法值拒绝，返回首个错误）
  let validated: Record<string, unknown>;
  try {
    validated = Object.fromEntries(Object.entries(payload).filter(([key]) => key !== 'accessRevision' && key !== 'expectedAppId').map(([key, value]) => {
      const check = EDITABLE_CONFIG_SCHEMAS[key];
      if (check === undefined) throw new TypeError(`不支持的字段: ${key}`);
      const currentValue = current[key];
      if (key === 'voice' || key === 'drawing') {
        if (!isRecord(value)) throw new TypeError(`${key} 必须是对象`);
        const patch = { ...value };
        for (const field of key === 'voice' ? ['ttsApiKey', 'asrApiKey'] : ['apiKey']) {
          if (patch[field] === '') delete patch[field];
        }
        const previous = isRecord(currentValue) ? currentValue : {};
        if (key === 'voice') {
          for (const kind of ['tts', 'asr']) {
            const changed = (suffix: string, fallback: string) => {
              const field = `${kind}${suffix}`;
              return field in patch && patch[field] !== (previous[field] ?? fallback);
            };
            if ((changed('Provider', 'custom') || changed('BaseUrl', '')) && !patch[`${kind}ApiKey`]) patch[`${kind}ApiKey`] = '';
          }
        } else if (!patch.apiKey && (('baseUrl' in patch && patch.baseUrl !== (previous.baseUrl ?? ''))
          || ('provider' in patch && patch.provider !== (previous.provider ?? 'custom')))) patch.apiKey = '';
        const schema = key === 'voice' ? VoiceConfigSchema : DrawingConfigSchema;
        for (const field of Object.keys(patch)) {
          if (!Object.hasOwn(schema.dict ?? {}, field) || patch[field] === null) throw new TypeError(`无效字段: ${key}.${field}`);
        }
        const checked = check(patch) as Record<string, unknown>;
        return [key, Object.fromEntries(Object.keys(patch).map(field => [field, checked[field]]))];
      }
      return [key, check(key === 'access' ? value : mergeConfigValue(currentValue, value), currentValue)];
    }));
    const resultingConfig = { ...current, ...validated };
    const personas = Array.isArray(resultingConfig.personas) ? resultingConfig.personas as PersonaConfig[] : [];
    const personaIds = new Set(personas.map(persona => persona.id));
    for (const key of ['directPersonaId', 'groupPersonaId'] as const) {
      const id = resultingConfig[key];
      if (typeof id === 'string' && id !== '' && !personaIds.has(id)) {
        throw new TypeError(`${key} 必须为空或引用人设库中的 ID`);
      }
    }
  } catch (err) {
    return rpcFailure('config/invalid', err instanceof TypeError ? err.message : String(err));
  }

  let persisted: boolean;
  try {
    const profileDir = getProfileDir() ?? undefined;
    const expectedAppId = options.boundAppId?.() ?? (typeof current.appId === 'string' ? current.appId : undefined);
    const { revision, appId } = readProfileAccessSnapshot(current.access, profileDir, expectedAppId);
    if (payload.expectedAppId !== (appId.length === 0 ? null : appId)) {
      return rpcFailure(RPC_ERROR_CODES.accountChanged, 'QQ 账号已变化，请刷新配置后重试。');
    }
    if (validated.access !== undefined && payload.accessRevision !== revision) {
      return rpcFailure(RPC_ERROR_CODES.configConflict, new AccessConfigConflict().message);
    }
    persisted = options.onUpdateConfig === undefined
      ? updateProfileConfig(validated, profileDir, undefined,
        validated.access === undefined ? undefined : { revision, fallback: current.access, appId: expectedAppId })
      : options.onUpdateConfig(validated);
  } catch (error) {
    if (error instanceof AccessConfigConflict) {
      return rpcFailure(RPC_ERROR_CODES.configConflict, error.message);
    }
    return rpcFailure('config/persist-failed', '无法读取或保存配置，请检查 profile 配置文件。');
  }
  if (!persisted) {
    return rpcFailure('config/persist-failed', '无法定位 profile 目录或写入失败');
  }
  logger.info('配置已保存，插件将自动重载');
  return rpcOk({ ok: true, message: '配置已保存，插件将自动重载（进行中的机器人会话将重置）' });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function mergeConfigValue(current: unknown, update: unknown): unknown {
  if (!isRecord(current) || !isRecord(update)) return update;
  return { ...current, ...Object.fromEntries(Object.entries(update).map(([key, value]) => [key, mergeConfigValue(current[key], value)])) };
}
