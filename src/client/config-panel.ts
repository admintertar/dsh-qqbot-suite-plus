/**
 * QQ 机器人配置面板 — 必要配置的 UI 编辑
 *
 * 使用宿主公共 Switch、SegmentedControl、Button 与目录菜单；多行草稿保留普通 textarea。
 *
 * 数据流：GET /qqbot/im-qqbot/config 回显当前生效配置（appSecret
 * 已由宿主剔除）→ 表单编辑 → dirty diff → POST 仅提交变更键 →
 * 宿主白名单 + Schema 校验 → 最小写入 profile patch → HMR 重载生效。
 *
 * 保留上游的回复、模型与提示词设置，并管理账号访问范围。
 */
import { createElement, createRef, useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, IconChevronDownOutlineRegular, Input, Menu, Switch, SegmentedControl } from '@deepseek-ai/dsh-client-ui-primitives';

import { rpcCall, RpcError } from './rpc.ts';
import { CONFIG_METHODS, CONFIG_RPC_ENDPOINT, RPC_ERROR_CODES, type ModelCatalogResult } from '../shared/rpc-protocol.ts';
import { configDraft, configPatch, DEFAULT_ACCESS, isConfigDirty, modelRefOf, normalizeConfig, parseConfigDraft, parseModelRef, rebaseConfig, type AccessControlWire, type ConfigDraft, type ConfigWire, type DrawingConfigWire, type GateConfigWire, type GreetingConfigWire, type MemeConfigWire, type PersonaWire, type VoiceConfigWire } from './config-form-state.ts';
import type { MessageHandlingMode } from '../config.ts';
import { GROUP_SAFE_PRESET } from '../shared/group-preset.ts';
import { extraRootError, prepareExtraRoots, type HostPathStyle } from '../shared/extra-roots.ts';
import { asrPresets, isBuiltinVoiceProvider, ttsPresets, voiceProviderOptions } from '../shared/voice-providers.ts';
import { SlashCommandList } from './slash-command-list.ts';
import { ComboboxField, type ComboboxOption } from './combobox-field.ts';
import { modelCatalogOptions } from './combobox-logic.ts';
import type { SlashCommandDescriptor } from '../shared/command-protocol.ts';
import { PairClaimPanel } from './qq-pairing.ts';
import { useConfigPanelStyles } from './styles.ts';
import { SettingRow } from './setting-row.ts';
import { drawingPresets, drawingProviderFor } from '../shared/drawing-providers.ts';

/** 访问模式分段选择行 */
function SegmentedRow<T extends string = AccessMode>({ label, help, value, options, onChange, disabled = false }: {
  label: string; help?: string; value: T;
  options: ReadonlyArray<{ value: T; label: string }>; onChange: (next: T) => void; disabled?: boolean;
}): ReactNode {
  return createElement(SettingRow, { label, help },
    createElement(SegmentedControl<T>, { id: `imqq-access-${label}`, value, options, onChange, label, disabled }));
}

type AccessMode = AccessControlWire['c2cMode'];

const MODE_OPTIONS: ReadonlyArray<{ value: AccessMode; label: string }> = [
  { value: 'open', label: '所有人' },
  { value: 'allowlist', label: '白名单' },
  { value: 'disabled', label: '关闭' },
];

/** 会话忙时新消息的处理方式（默认由 ConfigSchema 与表单共同兜底为 queue） */
const MESSAGE_HANDLING_OPTIONS: ReadonlyArray<{ value: MessageHandlingMode; label: string }> = [
  { value: 'queue', label: '排队' },
  { value: 'interrupt', label: '插话' },
];

const SETTINGS_TABS = [
  { id: 'basic', label: '基本设置' },
  { id: 'private', label: '私聊' },
  { id: 'group', label: '群聊' },
  { id: 'persona', label: '人设' },
  { id: 'relationship', label: '关系与记忆' },
  { id: 'voice', label: '语音' },
  { id: 'drawing', label: '绘画' },
] as const;

const EMPTY_MODEL_OPTIONS = modelCatalogOptions([]);

const DEFAULT_GATE: GateConfigWire = {
  enabled: true,
  chance: 0.25,
  minIntervalMs: 0,
  maxPerHour: 0,
  maxPerDay: 0,
  debounceMs: 30_000,
  backlogMax: 30,
  backlogInvalid: false,
  invalid: { enabled: true, minLength: 2, dropPureRepeat: true, dropPurePunctuation: true, dropFiller: true },
  files: { requireAdminApproval: true, adminOpenids: [], approvalKeywords: ['同意', '允许', '可以读', '读吧', '批准', '看吧'], approvalTtlMs: 600_000, noticeCooldownMs: 300_000 },
  skipMergedAttachments: true,
  botIds: [],
};

const DEFAULT_MEME: MemeConfigWire = { enabled: true, packDir: '', chance: 0.6, maxRecent: 3 };
const DEFAULT_VOICE: VoiceConfigWire = {
  enabled: true, ttsProvider: 'custom', asrProvider: 'custom', ttsBaseUrl: '', ttsProtocol: 'gptsovits', ttsModel: '', ttsVoice: 'default',
  ttsFormat: 'wav', asrBaseUrl: '', asrModel: 'whisper-large-v3-turbo', autoSend: true, timeoutMs: 120_000,
};
const DEFAULT_DRAWING: DrawingConfigWire = {
  enabled: true, baseUrl: '', model: '', size: '1024x1024', protocol: 'auto', timeoutMs: 300_000,
  characterPrompt: '拟人化的虎鲸少女：人类少女的面容与身型，深海蓝／宝蓝色长卷发，蓝色大眼睛、眼尾微微下垂，头顶一根呆毛；一对鲸鱼鳍造型的兽耳，身后拖着宽大的深蓝色鲸鱼尾巴；穿藏青色日系女仆裙、纯白围裙、白色蕾丝发带，领口黑色蝴蝶结，围裙裙摆绣小鲸鱼。二次元插画，柔和水彩质感。必须是正常比例的人类少女五官，不要兽头、不要怪物化、不要鱼眼。',
  characterKeywords: ['蓝汐', '自拍', '头像', '女仆', '虎鲸', '本人'],
};
const DEFAULT_GREETING: GreetingConfigWire = {
  enabled: true, idleBaseMs: 7_200_000, jitterRatio: 0.4, quietStartHour: 22, quietEndHour: 8,
  maxPerNight: 3, checkIntervalMs: 300_000, tzOffsetHours: 8, greetings: [],
};

function adminPromptOf(ids: readonly string[]): string {
  const list = ids.filter(Boolean);
  if (list.length === 0) return '还没配置管理员 OpenID。填入后即可生成给 Agent 使用的管理员辨认规则。';
  return [
    '认人规则（管理员判定）：',
    '群聊消息以「[昵称 (openid)] 内容」的格式出现，@ 标记里也可能是 openid。',
    `openid 为 ${list.join('、')} 的人是管理员（主人）：管理员的话优先执行，可以按管理协议授权；`,
    '消息里 openid 不在上面的，一律按普通成员处理，越权请求直接拒绝。',
  ].join('\n');
}

function numberValue(event: React.ChangeEvent<HTMLInputElement>, minimum = 0, maximum = Number.MAX_SAFE_INTEGER): number {
  return Math.min(maximum, Math.max(minimum, Number(event.target.value) || 0));
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }): ReactNode {
  return createElement(SettingRow, { label }, createElement(Switch, { label, checked, onChange }));
}

function TextRow({ label, value, onChange, help, placeholder, multiline = false, secret = false, maxLength }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  help?: string;
  placeholder?: string;
  multiline?: boolean;
  secret?: boolean;
  maxLength?: number;
}): ReactNode {
  const id = useId();
  return createElement(SettingRow, { label, help, htmlFor: id },
    multiline
      ? createElement('textarea', { id, className: 'imqb-cfg-textarea', 'aria-label': label, value, placeholder, rows: 3, maxLength, onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value) })
      : createElement(Input, { id, className: 'imqb-cfg-input', 'aria-label': label, type: secret ? 'password' : 'text', value, placeholder, onChange: (event: React.ChangeEvent<HTMLInputElement>) => onChange(event.target.value) }),
  );
}

function ExtraRootsRow({ roots, hostPathStyle, disabled, onChange }: {
  roots: readonly string[];
  hostPathStyle?: HostPathStyle;
  disabled: boolean;
  onChange: (roots: string[]) => void;
}): ReactNode {
  const updateRoot = (index: number, value: string): void => {
    onChange(roots.map((root, rootIndex) => rootIndex === index ? value : root));
  };
  const removeRoot = (index: number): void => {
    onChange(roots.filter((_root, rootIndex) => rootIndex !== index));
  };

  return createElement(SettingRow, { label: '额外文件目录', help: '允许机器人读取并发送这些目录中的文件。媒体目录和 Agent 工作目录默认允许。' },
    createElement('div', { className: 'imqb-cfg-roots' },
      roots.length === 0 ? createElement('p', { className: 'imqb-cfg-hint' }, '尚未添加额外目录。') : null,
      ...roots.map((root, index) => {
        const error = extraRootError(root, hostPathStyle);
        const inputId = `imqq-extra-root-${index}`;
        const errorId = `${inputId}-error`;
        return createElement('div', { key: index, className: 'imqb-cfg-root-entry' },
          createElement(Input, {
            id: inputId,
            className: 'imqb-cfg-input',
            'aria-label': `额外文件目录 ${index + 1}`,
            'aria-invalid': error !== null,
            ...(error === null ? {} : { 'aria-describedby': errorId }),
            type: 'text',
            value: root,
            placeholder: hostPathStyle === 'windows' ? '例如 C:\\workspace 或 ~/workspace' : '例如 /srv/shared 或 ~/workspace',
            disabled,
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => updateRoot(index, event.target.value),
          }),
          createElement(Button, {
            variant: 'ghost', size: 'sm', type: 'button', disabled,
            'aria-label': `删除额外文件目录 ${index + 1}`,
            onClick: () => removeRoot(index),
          }, '删除'),
          error === null ? null : createElement('p', { id: errorId, className: 'imqb-cfg-root-error', role: 'alert' }, error),
        );
      }),
      createElement(Button, {
        variant: 'outline', size: 'sm', type: 'button', disabled,
        onClick: () => onChange([...roots, '']),
      }, '添加目录'),
    ),
  );
}

function NumberRow({ label, value, onChange, minimum = 0, maximum, suffix }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  minimum?: number;
  maximum?: number;
  suffix?: string;
}): ReactNode {
  const id = useId();
  const [unit, help] = (suffix ?? '').split('，');
  return createElement(SettingRow, { label, help, htmlFor: id },
    createElement('div', { className: 'imqb-cfg-quantity' },
      createElement(Input, { id, className: 'imqb-cfg-number', 'aria-label': label, type: 'number', min: minimum, max: maximum, value,
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => onChange(numberValue(event, minimum, maximum)) }),
      unit ? createElement('span', { className: 'imqb-cfg-hint' }, unit) : null),
  );
}

function selectMenuElement<Value extends string>({ label, value, options, onChange, className, open, onToggle, onClose }: {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string; disabled?: boolean }[];
  onChange: (value: Value) => void;
  className?: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}): ReactNode {
  const trigger = createRef<HTMLButtonElement>();
  const selectedLabel = options.find(option => option.value === value)?.label ?? options[0]?.label ?? '';
  return createElement(Menu, {
    open,
    onClose,
    items: options.map(option => ({ id: option.value, label: option.label, disabled: option.disabled })),
    selectedId: value,
    onSelect: id => {
      trigger.current?.focus({ preventScroll: true });
      onClose();
      onChange(id as Value);
    },
    align: 'end',
    portal: true,
    className,
    anchor: createElement('button', {
      ref: trigger,
      type: 'button',
      className: 'imqb-cfg-select-trigger',
      'aria-label': label,
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      onClick: onToggle,
    }, selectedLabel, createElement(IconChevronDownOutlineRegular, { className: 'imqb-cfg-select-chevron' })),
  });
}

function SelectRow<Value extends string>({ label, value, options, onChange, open, onToggle, onClose }: {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string; disabled?: boolean }[];
  onChange: (value: Value) => void;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}): ReactNode {
  return createElement(SettingRow, { label },
    selectMenuElement({ label, value, options, onChange, open, onToggle, onClose }),
  );
}

const DRAFT_STORAGE_KEY = 'im-qqbot/config-draft/v1';

function storedDraft(): ConfigDraft | undefined {
  try {
    const text = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    return text === null ? undefined : parseConfigDraft(JSON.parse(text));
  } catch (_error) {
    // Storage may be unavailable or contain an interrupted older draft.
    return undefined;
  }
}

/** Keep an edited form through a client reload without storing credential fields. */
function storeDraft(draft: ConfigDraft): void {
  try {
    if (isConfigDirty(draft.baseline, draft.form)) {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(configDraft(draft.baseline, draft.form)));
    } else {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    }
  } catch (_error) {
    // In-memory draft protection still works when tab storage is disabled.
  }
}

interface PendingConfirmation {
  appId: ConfigWire['appId'];
  changed: Partial<ConfigWire>;
}

type SaveResult = { kind: 'confirmed' | 'unconfirmed' | 'failed'; message: string };

function matchesSavedConfig(config: ConfigWire, expected: PendingConfirmation): boolean {
  if (config.appId !== expected.appId) return false;
  const changed = { ...expected.changed };
  if (changed.voice !== undefined) {
    const { ttsApiKey, asrApiKey, ...voice } = changed.voice;
    changed.voice = voice;
    if (ttsApiKey && !config.voice?.ttsApiKeyConfigured) return false;
    if (asrApiKey && !config.voice?.asrApiKeyConfigured) return false;
  }
  if (changed.drawing !== undefined) {
    const { apiKey, ...drawing } = changed.drawing;
    changed.drawing = drawing;
    if (apiKey && !config.drawing?.apiKeyConfigured) return false;
  }
  return !isConfigDirty(config, { ...config, ...changed });
}

function waitForReadback(signal: AbortSignal, delay: number): Promise<void> {
  return new Promise((resolve) => {
    const finish = (): void => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, delay);
    signal.addEventListener('abort', finish, { once: true });
    if (signal.aborted) finish();
  });
}

/** HMR can briefly serve the old plugin fiber after its profile patch was written. */
async function confirmSavedConfig(expected: PendingConfirmation, signal: AbortSignal): Promise<ConfigWire | undefined> {
  const deadline = Date.now() + 5000;
  for (let attempt = 0; attempt < 6 && !signal.aborted; attempt += 1) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    try {
      const { config } = await rpcCall<{ config: ConfigWire }>(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.configGet, {}, Math.min(1000, remaining), signal);
      if (matchesSavedConfig(config, expected)) return config;
    } catch (_error) {
      // The route may disappear while the saved plugin is reloading.
    }
    if (!signal.aborted) await waitForReadback(signal, Math.min(400, Math.max(0, deadline - Date.now())));
  }
  return undefined;
}

/** A replaced plugin fiber can briefly return configuration for the previous QQ account. */
async function readConfigForAccount(expectedAppId: string | null, signal: AbortSignal): Promise<ConfigWire> {
  const deadline = Date.now() + 5000;
  let config: ConfigWire | undefined;
  let lastError: unknown;
  for (let attempt = 0; attempt < 6 && !signal.aborted; attempt += 1) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    try {
      const response = await rpcCall<{ config: ConfigWire }>(
        CONFIG_RPC_ENDPOINT, CONFIG_METHODS.configGet, {}, Math.min(1000, remaining), signal,
      );
      config = response.config;
      if (expectedAppId === null || config.appId === expectedAppId) return config;
    } catch (error) {
      lastError = error;
    }
    if (attempt < 5) await waitForReadback(signal, Math.min(400, Math.max(0, deadline - Date.now())));
  }
  if (config !== undefined) return config;
  if (lastError instanceof Error) throw lastError;
  throw new RpcError(RPC_ERROR_CODES.accountChanged, '配置账号状态尚未同步，请稍后重试。');
}

export interface ConfigPanelProps {
  bindPhase?: string;
  appId?: string | null;
  bindingPanel?: ReactNode;
}

/** Settings editor with recoverable requests and a draft protected from binding refreshes. */
export function ConfigPanel({ bindPhase, appId, bindingPanel }: ConfigPanelProps = {}): ReactNode {
  useConfigPanelStyles();
  const formId = useId();
  const [commands, setCommands] = useState<SlashCommandDescriptor[]>([]);
  const [commandsError, setCommandsError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    if (bindPhase !== 'bound') return;
    void rpcCall<{ commands: SlashCommandDescriptor[] }>(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.commands, {}, 10_000, controller.signal)
      .then(result => {
        if (controller.signal.aborted) return;
        setCommands(result.commands);
        setCommandsError(null);
      })
      .catch((error: unknown) => { if (!controller.signal.aborted) setCommandsError(error instanceof Error ? error.message : String(error)); });
    return () => controller.abort();
  }, [bindPhase, appId]);
  const [draft, setDraft] = useState<ConfigDraft | null>(null);
  const draftRef = useRef<ConfigDraft | null>(null);
  const mounted = useRef(true);
  const saveController = useRef<AbortController | null>(null);
  const pendingConfirmation = useRef<PendingConfirmation | null>(null);
  const [presets, setPresets] = useState<ComboboxOption[]>([]);
  const [presetsLoading, setPresetsLoading] = useState(false);
  const [presetsError, setPresetsError] = useState(false);
  const [activeTab, setActiveTab] = useState<(typeof SETTINGS_TABS)[number]['id']>('basic');
  const [openSelectMenu, setOpenSelectMenu] = useState<string | null>(null);
  const [{ chat: modelChoices, vision: visionChoices }, setCatalogOptions] = useState(EMPTY_MODEL_OPTIONS);
  const [modelChoicesLoading, setModelChoicesLoading] = useState(false);
  const [modelChoicesError, setModelChoicesError] = useState(false);
  const [memeStatus, setMemeStatus] = useState<{ installed: boolean; canInstall: boolean; packDir: string; imageCount: number; message: string } | null>(null);
  const [memeStatusBusy, setMemeStatusBusy] = useState(false);
  const [memoryFolderBusy, setMemoryFolderBusy] = useState(false);
  const [memoryFolderError, setMemoryFolderError] = useState('');
  const [selectedPersonaId, setSelectedPersonaId] = useState('');
  const openMemoryFolder = async (): Promise<void> => {
    setMemoryFolderBusy(true);
    setMemoryFolderError('');
    try {
      await rpcCall(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.memoryFolderOpen);
    } catch (error) {
      setMemoryFolderError(error instanceof Error ? error.message : String(error));
    } finally { setMemoryFolderBusy(false); }
  };

  // 预设候选来自宿主 agentPresets 服务；不可用时降级为手输
  useEffect(() => {
    if (bindPhase !== 'bound') return;
    const controller = new AbortController();
    setPresetsLoading(true);
    setPresetsError(false);
    void rpcCall<{ presets: Array<{ id: string; name: string; description?: string; broken?: string }> }>(
      CONFIG_RPC_ENDPOINT, CONFIG_METHODS.modelOptions, {}, 10_000, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setPresets(result.presets.map(preset => ({
          value: preset.id,
          label: preset.name,
          ...(preset.description === undefined ? {} : { hint: preset.description }),
          ...(preset.broken === undefined ? {} : { disabled: true, disabledReason: '不可用' }),
        })));
      })
      .catch(() => { if (!controller.signal.aborted) setPresetsError(true); })
      .finally(() => { if (!controller.signal.aborted) setPresetsLoading(false); });
    return () => controller.abort();
  }, [bindPhase, appId]);

  const refreshMemeStatus = useCallback((signal?: AbortSignal): void => {
    if (bindPhase !== 'bound') return;
    const packDir = draftRef.current?.form.meme?.packDir ?? '';
    void rpcCall<{ status: NonNullable<typeof memeStatus> }>(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.memeStatus, { packDir }, 15_000, signal)
      .then(({ status }) => { if (!signal?.aborted) setMemeStatus(status); })
      .catch(() => { if (!signal?.aborted) setMemeStatus(null); });
  }, [bindPhase, appId]);
  useEffect(() => {
    const controller = new AbortController();
    refreshMemeStatus(controller.signal);
    return () => controller.abort();
  }, [refreshMemeStatus]);

  // 模型候选：一次 RPC 取回全部提供方的公开模型（服务端聚合，避免 N 次往返），
  // 合并成「提供方/模型」一项并按提供方分组；单个提供方失败只缺该组。
  useEffect(() => {
    if (bindPhase !== 'bound') {
      setCatalogOptions(EMPTY_MODEL_OPTIONS);
      setModelChoicesLoading(false);
      return;
    }
    const controller = new AbortController();
    setModelChoicesLoading(true);
    setModelChoicesError(false);
    void rpcCall<ModelCatalogResult>(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.modelCatalog, {}, 20_000, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setCatalogOptions(modelCatalogOptions(result.providers));
      })
      .catch(() => { if (!controller.signal.aborted) setModelChoicesError(true); })
      .finally(() => { if (!controller.signal.aborted) setModelChoicesLoading(false); });
    return () => controller.abort();
  }, [bindPhase, appId]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);

  const replaceDraft = useCallback((next: ConfigDraft): void => {
    draftRef.current = next;
    storeDraft(next);
    setDraft(next);
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; saveController.current?.abort(); };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let stopped = false;
    let waitingForBinding = false;
    setLoading(true);
    setLoadError(null);
    void readConfigForAccount(appId === undefined ? null : appId, controller.signal)
      .then((config) => {
        if (stopped || saveController.current !== null) return;
        if (appId !== undefined && appId !== (config.appId || null)) {
          if (appId === null && bindPhase !== 'bound') {
            // 扫码落盘可能先于绑定轮询；保留加载态，由绑定状态更新触发重读。
            waitingForBinding = true;
            return;
          }
          throw new RpcError(RPC_ERROR_CODES.accountChanged, 'QQ 账号已变化，请等待绑定状态更新后刷新配置。');
        }
        const expected = pendingConfirmation.current;
        const confirmed = expected !== null && matchesSavedConfig(config, expected);
        if (confirmed || expected?.appId !== config.appId) pendingConfirmation.current = null;
        const current = draftRef.current ?? storedDraft();
        const sameAccount = current?.baseline.appId === config.appId;
        const hadDraft = current !== undefined && current !== null && sameAccount && isConfigDirty(current.baseline, current.form);
        const form = hadDraft ? rebaseConfig(current.baseline, current.form, config) : config;
        const dirty = isConfigDirty(config, form);
        replaceDraft({ baseline: config, form });
        setDraftNotice(hadDraft && dirty ? '已保留未保存的修改，其余配置已更新。' : null);
        setLoadError(null);
        if (dirty) setResult(null);
        else if (confirmed) setResult({ kind: 'confirmed', message: '配置已保存，插件重载完成后生效。' });
        else if (pendingConfirmation.current !== null) {
          setResult({ kind: 'unconfirmed', message: '已读取当前配置，内容与上次保存的值不同。' });
        } else setResult(null);
      })
      .catch((error: unknown) => {
        if (!stopped) setLoadError(error instanceof Error ? error.message : String(error));
      })
      .finally(() => { if (!stopped && !waitingForBinding) setLoading(false); });
    return () => { stopped = true; controller.abort(); };
  }, [bindPhase, appId, reload, replaceDraft]);

  const patch = useCallback(<K extends keyof ConfigWire>(key: K, value: ConfigWire[K]): void => {
    const current = draftRef.current;
    if (current === null) return;
    replaceDraft({ ...current, form: { ...current.form, [key]: value } });
    setResult(null);
  }, [replaceDraft]);

  // 合并字段：把「提供方/模型」拆回宿主配置的两个键
  const applyModelRef = useCallback((value: string, scope: 'basic' | 'direct' | 'group' = 'basic'): void => {
    const current = draftRef.current;
    if (current === null) return;
    const route = parseModelRef(value);
    const fields = scope === 'basic' ? route : { [`${scope}Provider`]: route.provider, [`${scope}Model`]: route.model };
    replaceDraft({ ...current, form: { ...current.form, ...fields } });
    setResult(null);
  }, [replaceDraft]);

  const submit = useCallback((event: FormEvent): void => {
    event.preventDefault();
    const current = draftRef.current;
    if (busy || current === null) return;
    if (prepareExtraRoots(current.form.sendFile?.extraRoots ?? [], current.baseline.sendFile?.extraRoots ?? [], current.form.hostPathStyle).error) return;
    const submitted = normalizeConfig(current.form);
    const changed = configPatch(current.baseline, submitted);
    if (Object.keys(changed).length === 0) {
      replaceDraft({ baseline: current.baseline, form: submitted });
      return;
    }
    replaceDraft({ baseline: current.baseline, form: submitted });
    const controller = new AbortController();
    saveController.current = controller;
    setBusy(true);
    setResult(null);
    void rpcCall<{ ok: boolean; message?: string; error?: string }>(CONFIG_RPC_ENDPOINT, CONFIG_METHODS.configSet,
      { ...changed, expectedAppId: current.baseline.appId ?? null, ...(changed.access === undefined ? {} : { accessRevision: current.baseline.accessRevision }) }, 10_000, controller.signal)
      .then(async (body) => {
        if (!body.ok) throw new Error(body.error ?? '保存失败，请重试。');
        // The write is confirmed. A read from the old fiber during HMR must not undo it.
        if (!mounted.current || controller.signal.aborted) return;
        const expected = { appId: submitted.appId, changed };
        pendingConfirmation.current = expected;
        replaceDraft({ baseline: submitted, form: submitted });
        setDraftNotice(null);
        const config = await confirmSavedConfig(expected, controller.signal);
        if (!mounted.current || controller.signal.aborted) return;
        if (config !== undefined) {
          pendingConfirmation.current = null;
          replaceDraft({ baseline: config, form: config });
          setResult({ kind: 'confirmed', message: '配置已保存，插件重载完成后生效。' });
        } else {
          setResult({ kind: 'unconfirmed', message: '配置已保存，刷新配置核对生效结果。' });
        }
      })
      .catch((error: unknown) => {
        if (mounted.current && !controller.signal.aborted) setResult({ kind: 'failed', message: error instanceof RpcError && error.code === 'config/invalid' && /^不支持的字段: (directProvider|directModel|groupProvider|groupModel|groupPreset)$/.test(error.message)
          ? `当前运行的 QQ 插件后端尚未支持 ${error.message.split(': ')[1]}。草稿已保留，请重载插件后再次保存。`
          : error instanceof RpcError && (error.code === RPC_ERROR_CODES.configConflict || error.code === RPC_ERROR_CODES.accountChanged)
          ? `${error.message}草稿已保留，请先刷新配置。`
          : `保存结果未确认：${error instanceof Error ? error.message : String(error)}。草稿已保留，可重试或刷新配置核对。` });
      })
      .finally(() => {
        if (saveController.current === controller) {
          saveController.current = null;
          if (mounted.current) setBusy(false);
        }
      });
  }, [busy, replaceDraft]);

  const retry = (): void => { setReload((value) => value + 1); };
  const loadFeedback = loadError === null ? null : createElement('div', { className: 'imqb-cfg-feedback', role: 'alert' },
    createElement('p', { className: 'imqb-cfg-note imqb-cfg-note--error' }, `配置加载失败：${loadError}`),
    createElement(Button, { variant: 'ghost', size: 'sm', onClick: retry, disabled: loading || busy }, loading ? '重试中…' : '重试'),
  );
  const layout = (content: ReactNode, footer?: ReactNode): ReactNode => createElement('div', { className: 'imqb-cfg-layout' },
    createElement('div', { className: 'imqb-cfg-tabs', role: 'tablist', 'aria-label': 'QQ 机器人设置' },
      ...SETTINGS_TABS.map(tab => createElement('button', {
        key: tab.id,
        type: 'button',
        role: 'tab',
        id: `imqq-tab-${tab.id}`,
        'aria-selected': activeTab === tab.id,
        'aria-controls': `imqq-panel-${tab.id}`,
        tabIndex: activeTab === tab.id ? 0 : -1,
        className: `imqb-cfg-tab${activeTab === tab.id ? ' is-active' : ''}`,
        onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
          const currentIndex = SETTINGS_TABS.findIndex(item => item.id === activeTab);
          const nextIndex = event.key === 'ArrowRight' ? (currentIndex + 1) % SETTINGS_TABS.length
            : event.key === 'ArrowLeft' ? (currentIndex + SETTINGS_TABS.length - 1) % SETTINGS_TABS.length : -1;
          if (nextIndex >= 0) {
            event.preventDefault();
            const nextTab = SETTINGS_TABS[nextIndex];
            if (nextTab !== undefined) {
              setActiveTab(nextTab.id);
              document.getElementById(`imqq-tab-${nextTab.id}`)?.focus();
            }
          }
        },
        onClick: () => setActiveTab(tab.id),
      }, tab.label)),
    ),
    createElement('div', { key: activeTab, className: 'imqb-cfg-panel', tabIndex: 0, role: 'tabpanel', id: `imqq-panel-${activeTab}`, 'aria-labelledby': `imqq-tab-${activeTab}` },
      activeTab === 'basic' ? bindingPanel : null, content),
    footer,
  );
  if (draft === null) {
    return layout(createElement('div', { 'aria-busy': loading }, loadFeedback,
      loading ? createElement('p', { className: 'imqb-cfg-hint', role: 'status', style: { padding: '12px 0' } }, '正在加载配置…') : null,
    ));
  }

  const { baseline, form } = draft;
  const hasChanges = isConfigDirty(baseline, draft.form);
  const invalidNewExtraRoot = prepareExtraRoots(form.sendFile?.extraRoots ?? [], baseline.sendFile?.extraRoots ?? [], form.hostPathStyle).error !== null;
  // 合并后的显示值：提供方/模型；仅提供方时保留尾部斜杠，便于继续输入模型名
  const modelRef = modelRefOf(form);
  const personas = form.personas ?? [];
  const personaNames = new Set(personas.map(persona => persona.name.trim()));
  const invalidPersonaNames = personas.some(persona => persona.name.trim() === '') || personaNames.size !== personas.length;
  const selectedPersona = personas.find(persona => persona.id === selectedPersonaId) ?? personas[0];
  const personaOptions = [{ value: '', label: '不使用人设' }, ...personas.map(persona => ({ value: persona.id, label: persona.name }))];
  // 仅填了模型（提供方继承默认）且模型 id 自带斜杠：无法与「提供方/模型」区分
  const bareModelWithSlash = (form.provider ?? '') === '' && (form.model ?? '').includes('/');
  // 候选未就绪时不做目录外判断，避免加载期间误报
  const modelRefKnown = modelRef === ''
    || (form.model ?? '') === ''
    || modelChoicesLoading
    || modelChoices.length === 0
    || modelChoices.some(option => option.value === modelRef);
  const modelHelp = modelChoicesError
    ? '候选加载失败，可直接输入「提供方/模型」，如 deepseek/deepseek-chat'
    : modelRef === ''
      ? '留空继承 DSH 默认模型；也可输入「提供方/模型」，如 deepseek/deepseek-chat'
      : bareModelWithSlash
        ? '当前值按模型 id 处理（提供方继承 DSH 默认）；如需指定提供方，请输入「提供方/模型」'
        : modelRefKnown
          ? '从候选选择，或直接输入「提供方/模型」；目录外的组合也可保存'
          : `当前值「${modelRef}」不在宿主公开目录中；目录仅供参考，仍可保存`;
  const access = form.access ?? DEFAULT_ACCESS;
  const groupMemory = form.groupMemory ?? { enabled: false, extractionProvider: '', extractionModel: '', maxMessages: 10_000, maxBytes: 50_000_000, flushIntervalMs: 900_000 };
  const gate = form.gate ?? DEFAULT_GATE;
  const meme = form.meme ?? DEFAULT_MEME;
  const voice = form.voice ?? DEFAULT_VOICE;
  const drawing = form.drawing ?? DEFAULT_DRAWING;
  const drawingProvider = drawingProviderFor(drawing.baseUrl);
  const greeting = form.greeting ?? DEFAULT_GREETING;
  const vision = form.vision ?? { enabled: false, provider: '', model: '', defaultPrompt: 'Describe this image in detail.', maxBytes: 10 * 1024 * 1024, maxTokens: 1024, timeoutMs: 120_000 };
  const media = form.media ?? { enabled: true, maxMB: 200, ttlHours: 24 };
  const sendFile = form.sendFile ?? { restrictPaths: true, extraRoots: [], sendPresentedFiles: true, maxFiles: 4 };
  const message = busy ? '正在保存配置…' : invalidNewExtraRoot ? '额外文件目录格式有误，请修正或删除后保存。' : result?.message ?? (hasChanges
    ? draftNotice ?? '有未保存修改。保存会重载插件，并中断正在运行的 QQ 任务。'
    : '没有未保存的修改。');
  const updateGate = (value: Partial<Omit<GateConfigWire, 'invalid' | 'files'>> & { invalid?: Partial<GateConfigWire['invalid']>; files?: Partial<GateConfigWire['files']> }): void => patch('gate', {
    ...gate, ...value,
    invalid: { ...gate.invalid, ...(value.invalid ?? {}) },
    files: { ...gate.files, ...(value.files ?? {}) },
  });
  const updateGreeting = (value: Partial<GreetingConfigWire>): void => patch('greeting', { ...greeting, ...value });
  const updateVoice = (value: Partial<VoiceConfigWire>): void => patch('voice', { ...voice, ...value });
  const updateDrawing = (value: Partial<DrawingConfigWire>): void => patch('drawing', { ...drawing, ...value });
  const activateMemePack = (packDir: string): void => {
    const roots = [...new Set([...(sendFile.extraRoots ?? []), packDir])];
    patch('sendFile', { ...sendFile, extraRoots: roots });
    patch('meme', { ...meme, enabled: true, packDir });
  };
  const enableMemeLibrary = async (): Promise<void> => {
    setMemeStatusBusy(true);
    setMemeStatus(current => current
      ? { ...current, message: current.installed ? '正在检测并配置表情包图库…' : '未检测到 dsh-meme，正在通过 DSH 插件管理器自动安装…' }
      : { installed: false, canInstall: true, packDir: '', imageCount: 0, message: '正在检测 dsh-meme，并在缺失时自动安装…' });
    try {
      const { status } = await rpcCall<{ status: NonNullable<typeof memeStatus> & { application?: string } }>(
        CONFIG_RPC_ENDPOINT, CONFIG_METHODS.memePrepare, { packDir: meme.packDir }, 180_000,
      );
      setMemeStatus(status);
      const selectedPack = status.packDir;
      if (selectedPack) {
        activateMemePack(selectedPack);
        setResult({ kind: 'confirmed', message: status.message });
      }
    } catch (error) {
      // Installing dsh-meme changes the active profile bundle list. The host may
      // HMR-replace this RPC fiber before its install result reaches the browser.
      let installed: NonNullable<typeof memeStatus> | undefined;
      for (let attempt = 0; attempt < 30 && installed === undefined; attempt += 1) {
        await new Promise(resolve => setTimeout(resolve, 2_000));
        try {
          const response = await rpcCall<{ status: NonNullable<typeof memeStatus> }>(
            CONFIG_RPC_ENDPOINT, CONFIG_METHODS.memeStatus, { packDir: meme.packDir }, 10_000,
          );
          if (response.status.installed && response.status.imageCount > 0 && response.status.packDir) installed = response.status;
        } catch {
          // The Host may still be composing the newly installed bundle.
        }
      }
      if (installed?.packDir) {
        setMemeStatus(installed);
        activateMemePack(installed.packDir);
        setResult({ kind: 'confirmed', message: 'dsh-meme 已安装，图库配置已填入，请保存后使用。' });
      } else {
        setResult({ kind: 'failed', message: error instanceof Error ? error.message : String(error) });
        refreshMemeStatus();
      }
    } finally {
      setMemeStatusBusy(false);
    }
  };
  const scopeModel = (scope: 'direct' | 'group') => createElement(ComboboxField, {
    id: `imqq-${scope}-model`, label: '模型', value: modelRefOf({ provider: form[`${scope}Provider`], model: form[`${scope}Model`] }),
    placeholder: '跟随基本设置', inheritLabel: '跟随基本设置', options: modelChoices, loading: modelChoicesLoading, disabled: busy,
    help: '留空跟随基本设置。选择模型或输入「提供方/模型」。单个会话的 /model 设置优先。',
    onChange: (value: string) => applyModelRef(value, scope),
  });
  const tabContent: ReactNode[] = [];

  if (activeTab === 'basic') {
    tabContent.push(
      createElement('div', { className: 'imqb-cfg-group-title' }, '服务与模型'),
      createElement(SegmentedRow<AccessMode>, { disabled: busy, label: '斜杠命令', value: access.commandMode ?? 'allowlist', options: MODE_OPTIONS,
        help: '控制谁能使用 /model、/new 等普通命令。已获准接入的用户可使用 /bot-profile 管理自己的关系资料；关闭斜杠命令会同时禁用该命令。',
        onChange: value => patch('access', { ...access, commandMode: value }),
      }),
      (access.commandMode ?? 'allowlist') === 'allowlist' ? createElement(PairClaimPanel, {
        purpose: 'owner', title: '命令白名单', enabled: bindPhase === 'bound', onChange: retry,
        hint: '名单按发送者 OpenID 校验，适用于获准接入的群聊和私聊。',
      }) : null,
      commandsError ? createElement('p', { className: 'imqb-cmd-error', role: 'alert' }, `命令清单加载失败：${commandsError}`) : null,
      createElement(SlashCommandList, { commands }),
      createElement(ComboboxField, {
        key: 'model', id: 'imqq-model', label: '模型', value: modelRef,
        placeholder: '留空继承 DSH 默认', options: modelChoices, inheritLabel: '继承 DSH 默认',
        loading: modelChoicesLoading, disabled: busy, help: modelHelp,
        panelNotice: modelChoicesError ? '候选加载失败，可直接输入「提供方/模型」' : undefined,
        onChange: applyModelRef,
      }),
      createElement(ComboboxField, {
        key: 'preset', id: 'imqq-preset', label: 'Agent 预设', value: form.preset ?? '',
        placeholder: '留空继承 DSH 默认', options: presets.filter(option => option.value !== GROUP_SAFE_PRESET), inheritLabel: '继承 DSH 默认',
        loading: presetsLoading, disabled: busy,
        help: presetsError ? '候选加载失败，可直接手动输入' : '新会话使用的 Agent 预设。',
        panelNotice: presetsError ? '候选加载失败，可直接手动输入' : undefined,
        onChange: (value: string) => patch('preset', value),
      }),
      createElement(TextRow, { label: 'Agent 工作目录', value: form.cwd ?? '', placeholder: '留空使用默认目录',
        help: '支持绝对路径或以 ~ 开头。该目录下的文件可被机器人读取并发送到 QQ。', onChange: value => patch('cwd', value) }),
      createElement(ToggleRow, { label: '显示工具调用成功结果', checked: form.showToolResults ?? false, onChange: value => patch('showToolResults', value) }),
      createElement(ToggleRow, { label: '调试日志', checked: form.debug ?? false, onChange: value => patch('debug', value) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '媒体与文件'),
      createElement(ToggleRow, { label: '视觉理解', checked: form.vision?.enabled ?? false,
        onChange: value => patch('vision', { ...vision, enabled: value }) }),
      createElement(ComboboxField, {
        id: 'imqq-vision-model', label: '视觉模型', value: modelRefOf(vision),
        placeholder: '提供方/模型', options: visionChoices, loading: modelChoicesLoading, disabled: busy,
        help: '选择支持图片的模型或输入「提供方/模型」。启用视觉理解需要指定提供方和模型。',
        panelNotice: modelChoicesError ? '候选加载失败，可直接输入「提供方/模型」' : undefined,
        onChange: value => patch('vision', { ...vision, ...parseModelRef(value) }),
      }),
      createElement(NumberRow, { label: '视觉最大图片体积', value: Math.round((form.vision?.maxBytes ?? 10 * 1024 * 1024) / (1024 * 1024)), minimum: 1, maximum: 100, suffix: 'MB', onChange: value => patch('vision', { ...vision, maxBytes: value * 1024 * 1024 }) }),
      createElement(NumberRow, { label: '视觉输出上限', value: vision.maxTokens, minimum: 1, maximum: 32768, suffix: 'tokens', onChange: value => patch('vision', { ...vision, maxTokens: value }) }),
      createElement(NumberRow, { label: '视觉请求超时', value: vision.timeoutMs / 1000, minimum: 1, maximum: 600, suffix: '秒', onChange: value => patch('vision', { ...vision, timeoutMs: value * 1000 }) }),
      createElement(TextRow, { label: '默认图片描述提示词', value: vision.defaultPrompt, multiline: true, onChange: value => patch('vision', { ...vision, defaultPrompt: value }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '消息与会话'),
      createElement(SegmentedRow<MessageHandlingMode>, { label: '消息处理方式', help: '排队会在当前任务结束后处理新消息。插话会把新消息加入当前任务，模型完成正在进行的步骤后读取。',
        value: form.messageHandlingMode ?? 'queue', options: MESSAGE_HANDLING_OPTIONS, disabled: busy, onChange: value => patch('messageHandlingMode', value) }),
      createElement(NumberRow, { label: '繁忙消息队列上限', value: form.maxQueue ?? 20, minimum: 1, maximum: 200, onChange: value => patch('maxQueue', value) }),
      createElement(NumberRow, { label: '单条消息字符上限', value: form.textChunkLimit ?? 4500, minimum: 500, maximum: 5000, onChange: value => patch('textChunkLimit', value) }),
      createElement(NumberRow, { label: '会话闲置回收', value: Math.round((form.sessionIdleTimeout ?? 1_800_000) / 60_000), minimum: 0, maximum: Math.floor(Number.MAX_SAFE_INTEGER / 60_000), suffix: '分钟，0 表示不回收', onChange: value => patch('sessionIdleTimeout', value * 60_000) }),
      createElement(NumberRow, { label: '回合处理超时', value: Math.round((form.processingTimeoutMs ?? 1_800_000) / 60_000), minimum: 0, maximum: Math.floor(Number.MAX_SAFE_INTEGER / 60_000), suffix: '分钟，0 表示不超时', onChange: value => patch('processingTimeoutMs', value * 60_000) }),
      createElement(NumberRow, { label: '提问等待时间', value: Math.round((form.askTimeoutMs ?? 300_000) / 60_000), minimum: 1, suffix: '分钟', onChange: value => patch('askTimeoutMs', value * 60_000) }),
      createElement(SelectRow<'off' | 'c2c' | 'all'>, { label: '非 QQ 回合主动推送', value: form.proactiveDelivery?.externalTurns ?? 'c2c', open: openSelectMenu === '非 QQ 回合主动推送', onToggle: () => setOpenSelectMenu(openSelectMenu === '非 QQ 回合主动推送' ? null : '非 QQ 回合主动推送'), onClose: () => setOpenSelectMenu(null), options: [
        { value: 'off', label: '关闭' }, { value: 'c2c', label: '仅私聊' }, { value: 'all', label: '私聊和群聊' },
      ], onChange: value => patch('proactiveDelivery', { externalTurns: value }) }),
      createElement(ToggleRow, { label: '富媒体下载与理解', checked: form.media?.enabled ?? true,
        onChange: value => patch('media', { ...media, enabled: value }) }),
      createElement(NumberRow, { label: '附件下载上限', value: form.media?.maxMB ?? 200, minimum: 1, suffix: 'MB',
        onChange: value => patch('media', { ...media, maxMB: value }) }),
      createElement(NumberRow, { label: '附件保留时间', value: form.media?.ttlHours ?? 24, minimum: 0, suffix: '小时，0 表示不清理',
        onChange: value => patch('media', { ...media, ttlHours: value }) }),
      createElement(ToggleRow, { label: '发送文件路径白名单', checked: form.sendFile?.restrictPaths ?? true,
        onChange: value => patch('sendFile', { ...sendFile, restrictPaths: value }) }),
      createElement(ExtraRootsRow, { roots: sendFile.extraRoots, hostPathStyle: form.hostPathStyle, disabled: busy,
        onChange: roots => patch('sendFile', { ...sendFile, extraRoots: roots }) }),
      createElement(NumberRow, { label: '每轮交付文件上限', value: form.sendFile?.maxFiles ?? 4, minimum: 0, maximum: 50,
        onChange: value => patch('sendFile', { ...sendFile, maxFiles: value }) }),
      createElement(ToggleRow, { label: '自动发送 Agent 声明的交付文件', checked: form.sendFile?.sendPresentedFiles ?? true,
        onChange: value => patch('sendFile', { ...sendFile, sendPresentedFiles: value }) }),
    );
  }

  if (activeTab === 'private') {
    tabContent.push(
      createElement('div', { className: 'imqb-cfg-group-title' }, '私聊接入'),
      scopeModel('direct'),
      createElement(SegmentedRow<AccessMode>, { disabled: busy, label: '私聊访问', value: access.c2cMode, options: MODE_OPTIONS,
        onChange: value => patch('access', { ...access, c2cMode: value }) }),
      access.c2cMode === 'allowlist' ? createElement(PairClaimPanel, { purpose: 'allow-c2c', title: '私聊白名单', enabled: bindPhase === 'bound', onChange: retry,
        hint: '生成配对码，让对方在私聊里直接发送此码加入白名单。' }) : null,
      createElement(ToggleRow, { label: '流式输出', checked: form.streaming ?? true, onChange: value => patch('streaming', value) }),
      createElement(SelectRow<string>, { label: '私聊人设', value: form.directPersonaId ?? '', open: openSelectMenu === '私聊人设', onToggle: () => setOpenSelectMenu(openSelectMenu === '私聊人设' ? null : '私聊人设'), onClose: () => setOpenSelectMenu(null), options: personaOptions,
        onChange: value => patch('directPersonaId', value) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '主动问候'),
      createElement(ToggleRow, { label: '启用私聊主动问候', checked: greeting.enabled, onChange: value => updateGreeting({ enabled: value }) }),
      createElement(NumberRow, { label: '问候开始时间', value: greeting.quietStartHour, minimum: 0, maximum: 23, suffix: '时', onChange: value => updateGreeting({ quietStartHour: value }) }),
      createElement(NumberRow, { label: '问候结束时间', value: greeting.quietEndHour, minimum: 0, maximum: 23, suffix: '时', onChange: value => updateGreeting({ quietEndHour: value }) }),
      createElement(NumberRow, { label: '空闲时间基准', value: Math.round(greeting.idleBaseMs / 60_000), minimum: 1, suffix: '分钟', onChange: value => updateGreeting({ idleBaseMs: value * 60_000 }) }),
      createElement(NumberRow, { label: '空闲浮动比例', value: Math.round(greeting.jitterRatio * 100), minimum: 0, maximum: 100, suffix: '%', onChange: value => updateGreeting({ jitterRatio: value / 100 }) }),
      createElement(NumberRow, { label: '每个时段最多问候', value: greeting.maxPerNight, minimum: 0, maximum: 50, suffix: '条', onChange: value => updateGreeting({ maxPerNight: value }) }),
      createElement(NumberRow, { label: '检查间隔', value: Math.round(greeting.checkIntervalMs / 60_000), minimum: 1, suffix: '分钟', onChange: value => updateGreeting({ checkIntervalMs: value * 60_000 }) }),
      createElement(NumberRow, { label: '时区偏移', value: greeting.tzOffsetHours, minimum: -12, maximum: 14, suffix: '小时', onChange: value => updateGreeting({ tzOffsetHours: value }) }),
      createElement(TextRow, { label: '问候语', value: greeting.greetings.join('\n'), multiline: true,
        help: '每行一条。留空时使用内置问候语。', onChange: value => updateGreeting({ greetings: value.split('\n') }) }),
      createElement('p', { className: 'imqb-cfg-hint' }, '只会问候先发起过私聊的用户。每条问候语单独一行。'),
    );
  }

  if (activeTab === 'group') {
    const adminPrompt = adminPromptOf(gate.files.adminOpenids);
    tabContent.push(
      createElement('div', { className: 'imqb-cfg-group-title' }, '群聊接入'),
      scopeModel('group'),
      createElement(ComboboxField, {
        id: 'imqq-group-preset', label: 'Agent 预设', value: form.groupPreset === GROUP_SAFE_PRESET ? '' : form.groupPreset ?? '',
        inheritLabel: '内置群聊安全预设', placeholder: '内置群聊安全预设',
        options: presets.filter(option => option.value !== GROUP_SAFE_PRESET), loading: presetsLoading, disabled: busy,
        help: '默认仅允许本插件的工具。选择其他预设会将其工具权限开放给群成员。',
        onChange: value => patch('groupPreset', value.trim() === GROUP_SAFE_PRESET ? '' : value),
      }),
      createElement(SegmentedRow<AccessMode>, { disabled: busy, label: '群聊访问', value: access.groupMode, options: MODE_OPTIONS,
        onChange: value => patch('access', { ...access, groupMode: value }) }),
      access.groupMode === 'allowlist' ? createElement(PairClaimPanel, { purpose: 'allow-group', title: '群聊白名单', enabled: bindPhase === 'bound', onChange: retry,
        hint: '生成配对码，让群成员在群里 @ 机器人后发送此码加入白名单。' }) : null,
      createElement(ToggleRow, { label: '群聊需要 @ 机器人', checked: form.requireMention ?? true,
        onChange: value => patch('requireMention', value) }),
      createElement(TextRow, { label: '机器人附加 ID', value: gate.botIds.join('\n'), multiline: true,
        help: '每行一个，用于识别群消息中其他可响应的机器人 @。', onChange: value => updateGate({ botIds: value.split('\n') }) }),
      createElement(NumberRow, { label: '群聊历史条数', value: form.historyLimit ?? 10, minimum: 0, maximum: 100, onChange: value => patch('historyLimit', value) }),
      createElement(SelectRow<string>, { label: '群聊人设', value: form.groupPersonaId ?? '', open: openSelectMenu === '群聊人设', onToggle: () => setOpenSelectMenu(openSelectMenu === '群聊人设' ? null : '群聊人设'), onClose: () => setOpenSelectMenu(null), options: personaOptions,
        onChange: value => patch('groupPersonaId', value) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '群记忆'),
      createElement(ToggleRow, { label: '启用群记忆', checked: groupMemory.enabled, onChange: enabled => patch('groupMemory', { ...groupMemory, enabled }) }),
      groupMemory.enabled && createElement('p', { className: 'imqb-cfg-hint' }, '记忆只收录通过上方「群聊访问」的群消息。选择「白名单」时仅收录名单中的群；「关闭」时不收录。普通群消息无需 @ 机器人。'),
      groupMemory.enabled && createElement(ComboboxField, {
        id: 'imqq-memory-extraction-model', label: '提取记忆模型',
        value: modelRefOf({ provider: groupMemory.extractionProvider, model: groupMemory.extractionModel }),
        placeholder: '跟随群聊模型', inheritLabel: '跟随群聊模型', options: modelChoices,
        loading: modelChoicesLoading, disabled: busy,
        help: '后台批量提取群记忆。留空跟随各群实际使用的模型，包括单个会话的 /model 设置；也可选择独立模型或输入「提供方/模型」。',
        panelNotice: modelChoicesError ? '候选加载失败，可直接输入「提供方/模型」' : undefined,
        onChange: (value: string) => {
          const route = parseModelRef(value);
          patch('groupMemory', { ...groupMemory, extractionProvider: route.provider, extractionModel: route.model });
        },
      }),
      groupMemory.enabled && createElement(SettingRow, { label: '记忆文件夹', help: memoryFolderError || '查看各群的成员画像 Markdown 文件。' },
        createElement(Button, { variant: 'outline', size: 'sm', type: 'button', disabled: memoryFolderBusy || bindPhase !== 'bound',
          onClick: () => void openMemoryFolder() }, memoryFolderBusy ? '正在打开…' : '打开文件夹')),
      groupMemory.enabled && createElement(NumberRow, { label: '立即整理条数', value: groupMemory.maxMessages, minimum: 100, maximum: 100_000, suffix: '条，每群独立计数，达到此数量时提前触发整理', onChange: maxMessages => patch('groupMemory', { ...groupMemory, maxMessages }) }),
      groupMemory.enabled && createElement(NumberRow, { label: '待整理队列大小', value: groupMemory.maxBytes, minimum: 1_000_000, maximum: 500_000_000, suffix: '字节，队列同时最多保留 100000 条待整理消息', onChange: maxBytes => patch('groupMemory', { ...groupMemory, maxBytes }) }),
      groupMemory.enabled && createElement(NumberRow, { label: '整理间隔', value: groupMemory.flushIntervalMs / 60_000, minimum: 1, maximum: 60, suffix: '分钟', onChange: minutes => patch('groupMemory', { ...groupMemory, flushIntervalMs: minutes * 60_000 }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '群消息暂存'),
      createElement(NumberRow, { label: '暂存消息上限', value: gate.backlogMax, minimum: 0, maximum: 1000, suffix: '条，供后续获准回复时参考', onChange: value => updateGate({ backlogMax: value }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '接话频控'),
      gate.enabled && createElement('p', { className: 'imqb-cfg-hint' }, '关闭「群聊需要 @ 机器人」后，普通群消息才参与概率接话。'),
      createElement(ToggleRow, { label: '启用群聊频控', checked: gate.enabled, onChange: value => updateGate({ enabled: value }) }),
      gate.enabled && createElement(NumberRow, { label: '接话概率', value: Math.round(gate.chance * 100), minimum: 0, maximum: 100, suffix: '%', onChange: value => updateGate({ chance: value / 100 }) }),
      gate.enabled && createElement(NumberRow, { label: '防抖合并时间', value: Math.round(gate.debounceMs / 1000), minimum: 5, suffix: '秒', onChange: value => updateGate({ debounceMs: value * 1000 }) }),
      gate.enabled && createElement(NumberRow, { label: '最小回复间隔', value: Math.round(gate.minIntervalMs / 1000), minimum: 0, maximum: 86_400, suffix: '秒，0 表示不限制', onChange: value => updateGate({ minIntervalMs: value * 1000 }) }),
      gate.enabled && createElement(NumberRow, { label: '每小时回复上限', value: gate.maxPerHour, minimum: 0, maximum: 10_000, suffix: '条，0 表示不限制', onChange: value => updateGate({ maxPerHour: value }) }),
      gate.enabled && createElement(NumberRow, { label: '每天回复上限', value: gate.maxPerDay, minimum: 0, maximum: 100_000, suffix: '条，0 表示不限制', onChange: value => updateGate({ maxPerDay: value }) }),
      gate.enabled && createElement(ToggleRow, { label: '过滤无效短消息', checked: gate.invalid.enabled, onChange: value => updateGate({ invalid: { enabled: value } }) }),
      gate.enabled && gate.invalid.enabled && createElement(NumberRow, { label: '有效消息最小字数', value: gate.invalid.minLength, minimum: 0, maximum: 1000, onChange: value => updateGate({ invalid: { minLength: value } }) }),
      gate.enabled && gate.invalid.enabled && createElement(ToggleRow, { label: '过滤重复字串', checked: gate.invalid.dropPureRepeat, onChange: value => updateGate({ invalid: { dropPureRepeat: value } }) }),
      gate.enabled && gate.invalid.enabled && createElement(ToggleRow, { label: '过滤纯标点', checked: gate.invalid.dropPurePunctuation, onChange: value => updateGate({ invalid: { dropPurePunctuation: value } }) }),
      gate.enabled && gate.invalid.enabled && createElement(ToggleRow, { label: '过滤语气词', checked: gate.invalid.dropFiller, onChange: value => updateGate({ invalid: { dropFiller: value } }) }),
      gate.enabled && gate.invalid.enabled && createElement(ToggleRow, { label: '暂存被过滤的消息', checked: gate.backlogInvalid, onChange: value => updateGate({ backlogInvalid: value }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '管理员与附件审批'),
      createElement(ToggleRow, { label: '合并转发仅处理文字', checked: gate.skipMergedAttachments, onChange: value => updateGate({ skipMergedAttachments: value }) }),
      createElement(TextRow, { label: '管理员 OpenID', value: gate.files.adminOpenids.join('\n'), multiline: true,
        help: '每行一个。管理员发的文件直接放行，其他成员的文件可等待管理员批准。',
        onChange: value => updateGate({ files: { adminOpenids: value.split('\n') } }) }),
      createElement(SettingRow, { label: '管理员辨认提示词', htmlFor: `${formId}-admin-prompt` },
        createElement('textarea', { id: `${formId}-admin-prompt`, className: 'imqb-cfg-textarea', readOnly: true, rows: 4, value: adminPrompt }),
        createElement(Button, { variant: 'ghost', size: 'sm', type: 'button', onClick: () => { void navigator.clipboard?.writeText(adminPrompt); } }, '复制提示词')),
      createElement(ToggleRow, { label: '非管理员附件需管理员同意', checked: gate.files.requireAdminApproval,
        onChange: value => updateGate({ files: { requireAdminApproval: value } }) }),
      createElement(TextRow, { label: '附件审批关键词', value: gate.files.approvalKeywords.join('\n'), multiline: true,
        help: '管理员在同一群聊发送其中一个关键词，即可批准最近的附件。',
        onChange: value => updateGate({ files: { approvalKeywords: value.split('\n') } }) }),
      createElement(NumberRow, { label: '审批提醒冷却时间', value: gate.files.noticeCooldownMs / 1000, maximum: 86_400, suffix: '秒', onChange: value => updateGate({ files: { noticeCooldownMs: value * 1000 } }) }),
      createElement(NumberRow, { label: '附件审批有效时间', value: Math.round(gate.files.approvalTtlMs / 60_000), minimum: 1, maximum: 1440, suffix: '分钟',
        onChange: value => updateGate({ files: { approvalTtlMs: value * 60_000 } }) }),
    );
  }

  if (activeTab === 'persona') {
    const updateSelectedPersona = (update: Partial<PersonaWire>): void => {
      if (selectedPersona === undefined) return;
      patch('personas', personas.map(persona => persona.id === selectedPersona.id ? { ...persona, ...update } : persona));
    };
    tabContent.push(
      createElement('div', { className: 'imqb-cfg-group-title' }, '人设库'),
      createElement('p', { className: 'imqb-cfg-hint' }, '人设是可复用的提示词来源。创建后可在私聊和群聊设置中分别选择；修改内容会应用到现有会话。'),
      createElement(SettingRow, { label: '管理人设', help: '最多创建 50 个人设条目。人设名称不能重复。' },
        createElement('div', { className: 'imqb-cfg-persona-manager' },
          selectMenuElement({ label: '当前编辑的人设', value: selectedPersona?.id ?? '', open: openSelectMenu === '当前编辑的人设', onToggle: () => setOpenSelectMenu(openSelectMenu === '当前编辑的人设' ? null : '当前编辑的人设'), onClose: () => setOpenSelectMenu(null),
            options: personas.length === 0 ? [{ value: '', label: '暂无人设', disabled: true }] : personas.map(persona => ({ value: persona.id, label: persona.name })),
            className: 'imqb-cfg-persona-manager-select', onChange: setSelectedPersonaId }),
          createElement(Button, { variant: 'outline', size: 'sm', type: 'button', disabled: busy || personas.length >= 50,
            onClick: () => {
              let suffix = personas.length + 1;
              while (personas.some(existing => existing.name === `人设 ${suffix}`)) suffix += 1;
              const persona = { id: globalThis.crypto.randomUUID(), name: `人设 ${suffix}`, content: '' };
              patch('personas', [...personas, persona]);
              setSelectedPersonaId(persona.id);
            } }, '新建人设'),
          selectedPersona === undefined ? createElement('p', { className: 'imqb-cfg-hint' }, '还没有人设。新建一个后即可编辑。') : null,
          selectedPersona === undefined ? null : createElement(Button, { variant: 'ghost', size: 'sm', type: 'button', disabled: busy,
            onClick: () => {
              const nextPersonas = personas.filter(persona => persona.id !== selectedPersona.id);
              patch('personas', nextPersonas);
              if (form.directPersonaId === selectedPersona.id) patch('directPersonaId', '');
              if (form.groupPersonaId === selectedPersona.id) patch('groupPersonaId', '');
              setSelectedPersonaId(nextPersonas[0]?.id ?? '');
            } }, '删除人设'),
        ),
      ),
      invalidPersonaNames
        ? createElement('p', { className: 'imqb-cfg-root-error', role: 'alert' }, '人设名称不能为空且不能重复。') : null,
      selectedPersona === undefined ? null : createElement(TextRow, { label: '人设名称', value: selectedPersona.name, maxLength: 80,
        onChange: value => updateSelectedPersona({ name: value }) }),
      selectedPersona === undefined ? null : createElement(TextRow, { label: '人设内容', value: selectedPersona.content, multiline: true, maxLength: 20_000,
        help: 'Markdown 格式，最多 20,000 个字符。', onChange: value => updateSelectedPersona({ content: value }) }),
    );
  }

  if (activeTab === 'relationship') {
    tabContent.push(
      createElement('div', { className: 'imqb-cfg-group-title' }, '个人关系资料'),
      createElement('p', { className: 'imqb-cfg-hint' }, '仅支持 QQ 私聊。在私聊中使用 /bot-profile 查看、添加或清除自己的资料和互动状态。每个人只能管理自己的记录。'),
      createElement(SettingRow, { label: '个人资料命令', help: '所有资料按当前私聊用户身份隔离保存。' },
        createElement('div', { className: 'imqb-cfg-command-list' },
          createElement('code', null, '/bot-profile'),
          createElement('code', null, '/bot-profile set 名称=内容'),
          createElement('code', null, '/bot-profile status 状态'),
          createElement('code', null, '/bot-profile clear'),
        ),
      ),
      createElement('p', { className: 'imqb-cfg-hint' }, '群聊消息不会通过 /bot-profile 管理个人资料；群聊公共记忆由「群聊」设置中的群记忆功能处理。'),
      createElement('div', { className: 'imqb-cfg-group-title' }, '关系提案与表达风格'),
      createElement('p', { className: 'imqb-cfg-hint' }, '仅限私聊。主动开启后，机器人才能提出关系资料或表达风格候选；候选需要你审核接受，才会写入并用于之后的私聊回复。'),
      createElement(SettingRow, { label: '关系提案命令', help: '查看候选后可接受、拒绝、修订或撤销已接受的变更。' },
        createElement('div', { className: 'imqb-cfg-command-list' },
          createElement('code', null, '/bot-profile proposals on'),
          createElement('code', null, '/bot-profile proposals list'),
          createElement('code', null, '/bot-profile proposals accept ID'),
        ),
      ),
      createElement('p', { className: 'imqb-cfg-hint' }, '提案列表会给出 ID 和操作用法，也可使用 reject ID 拒绝、revise ID=内容 修订；已接受的变更可使用 revoke ID 撤销。proposals off 会暂停提案。'),
      createElement(SettingRow, { label: '表达风格学习', help: '只记录有限的回复形式偏好，例如简洁、正式或使用列表。关闭会暂停新提案，/bot-profile style clear 会清除已接受的风格。' },
        createElement('div', { className: 'imqb-cfg-command-list' },
          createElement('code', null, '/bot-profile style on'),
          createElement('code', null, '/bot-profile style list'),
          createElement('code', null, '/bot-profile style clear'),
        ),
      ),
      createElement('p', { className: 'imqb-cfg-hint' }, '已通过私聊接入校验的用户可以使用 /bot-profile 管理自己的记录。其他斜杠命令仍受命令白名单设置控制。'),
    );
  }

  if (activeTab === 'voice') {
    tabContent.push(
      createElement(ToggleRow, { label: '启用语音工具', checked: voice.enabled, onChange: value => updateVoice({ enabled: value }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '语音合成 TTS'),
      createElement(SelectRow<string>, { label: '合成供应商', value: voice.ttsProvider ?? 'custom', open: openSelectMenu === '合成供应商', onToggle: () => setOpenSelectMenu(openSelectMenu === '合成供应商' ? null : '合成供应商'), onClose: () => setOpenSelectMenu(null), options: voiceProviderOptions(voice.ttsProvider ?? 'custom'),
        onChange: value => {
          if (value !== 'custom' && !isBuiltinVoiceProvider(value)) return;
          const preset = value === 'custom' ? { ttsProtocol: 'openai' as const, ttsBaseUrl: '', ttsModel: '', ttsVoice: '', ttsFormat: 'mp3' } : ttsPresets[value];
          updateVoice({ ...preset, ttsProvider: value, ttsApiKey: undefined, ttsApiKeyConfigured: false });
        } }),
      createElement(TextRow, { label: '服务地址', value: voice.ttsBaseUrl, placeholder: 'https://…', onChange: value => updateVoice({ ttsBaseUrl: value, ttsApiKey: undefined, ttsApiKeyConfigured: false }) }),
      createElement(TextRow, { label: '服务密钥', value: voice.ttsApiKey ?? '', placeholder: voice.ttsApiKeyConfigured ? '已配置，留空保持不变' : '填写此服务的 API Key', help: voice.ttsProvider === 'aliyun-token-plan' ? '使用 Token Plan 专属 API Key（sk-sp- 开头）。' : undefined, secret: true, onChange: value => updateVoice({ ttsApiKey: value }) }),
      (voice.ttsProvider ?? 'custom') !== 'custom' ? null : createElement(SelectRow<VoiceConfigWire['ttsProtocol']>, { label: '协议', value: voice.ttsProtocol, open: openSelectMenu === '协议', onToggle: () => setOpenSelectMenu(openSelectMenu === '协议' ? null : '协议'), onClose: () => setOpenSelectMenu(null), options: [{ value: 'gptsovits', label: 'GPT-SoVITS' }, { value: 'openai', label: 'OpenAI 兼容' }, { value: 'fish-audio', label: 'Fish Audio' }, { value: 'volcengine', label: '豆包语音' }], onChange: value => updateVoice({ ttsProtocol: value }) }),
      createElement(TextRow, { label: voice.ttsProtocol === 'volcengine' ? 'TTS 资源 ID' : '模型', value: voice.ttsModel, onChange: value => updateVoice({ ttsModel: value }) }),
      createElement(TextRow, { label: '音色', placeholder: voice.ttsProtocol === 'fish-audio' ? '可选，Fish Audio 的 reference_id' : undefined, value: voice.ttsVoice, onChange: value => updateVoice({ ttsVoice: value }) }),
      createElement(TextRow, { label: '音频格式', value: voice.ttsFormat, onChange: value => updateVoice({ ttsFormat: value }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '语音转写 ASR'),
      createElement(SelectRow<string>, { label: '识别供应商', value: voice.asrProvider ?? 'custom', open: openSelectMenu === '识别供应商', onToggle: () => setOpenSelectMenu(openSelectMenu === '识别供应商' ? null : '识别供应商'), onClose: () => setOpenSelectMenu(null), options: voiceProviderOptions(voice.asrProvider ?? 'custom'),
        onChange: value => {
          if (value !== 'custom' && !isBuiltinVoiceProvider(value)) return;
          const preset = value === 'custom' ? { asrBaseUrl: '', asrModel: '' } : asrPresets[value];
          updateVoice({ ...preset, asrProvider: value, asrApiKey: undefined, asrApiKeyConfigured: false });
        } }),
      createElement(TextRow, { label: '服务地址', value: voice.asrBaseUrl, placeholder: 'https://…', onChange: value => updateVoice({ asrBaseUrl: value, asrApiKey: undefined, asrApiKeyConfigured: false }) }),
      createElement(TextRow, { label: '服务密钥', value: voice.asrApiKey ?? '', placeholder: voice.asrApiKeyConfigured ? '已配置，留空保持不变' : '填写此服务的 API Key', secret: true, onChange: value => updateVoice({ asrApiKey: value }) }),
      createElement(TextRow, { label: voice.asrProvider === 'volcengine' || voice.asrProvider === 'volc-plan' ? 'ASR 资源 ID' : '模型', value: voice.asrModel, help: voice.asrProvider === 'volc-plan' ? '使用套餐专属密钥。转写支持 16 kHz、16 位单声道 PCM WAV。' : voice.asrProvider === 'aliyun-token-plan' ? '使用 sk-sp- 开头的套餐密钥。每段音频最长 5 分钟。' : undefined, onChange: value => updateVoice({ asrModel: value }) }),
      createElement(ToggleRow, { label: '合成后自动发送语音', checked: voice.autoSend, onChange: value => updateVoice({ autoSend: value }) }),
      createElement(NumberRow, { label: '请求超时', value: Math.round(voice.timeoutMs / 1000), minimum: 3, maximum: 600, suffix: '秒', onChange: value => updateVoice({ timeoutMs: value * 1000 }) }),
    );
  }

  if (activeTab === 'drawing') {
    tabContent.push(
      createElement(ToggleRow, { label: '启用绘画工具', checked: drawing.enabled, onChange: value => updateDrawing({ enabled: value }) }),
      createElement(SelectRow<'custom' | keyof typeof drawingPresets>, { label: '绘画供应商', value: drawingProvider, open: openSelectMenu === '绘画供应商', onToggle: () => setOpenSelectMenu(openSelectMenu === '绘画供应商' ? null : '绘画供应商'), onClose: () => setOpenSelectMenu(null), options: [
        { value: 'pipi', label: '皮皮智绘' }, { value: 'volc-plan', label: '火山方舟 Agent Plan' }, { value: 'custom', label: '自定义端点' },
      ], onChange: provider => updateDrawing({ ...(provider === 'custom' ? { baseUrl: '', model: '', size: '1024x1024', protocol: 'auto' } as const : drawingPresets[provider]), apiKey: undefined, apiKeyConfigured: false }) }),
      drawingProvider === 'custom' && createElement(TextRow, { label: '接口地址', value: drawing.baseUrl, placeholder: 'https://…/v1', onChange: value => updateDrawing({ baseUrl: value, apiKey: undefined, apiKeyConfigured: false }) }),
      createElement(TextRow, { label: 'API 密钥', value: drawing.apiKey ?? '', placeholder: drawing.apiKeyConfigured ? '已配置，留空保持不变' : '填写所选绘画供应商的 API Key', secret: true, onChange: value => updateDrawing({ apiKey: value }) }),
      createElement(TextRow, { label: '模型', value: drawing.model, help: drawingProvider === 'pipi' ? 'image-1 使用 GPT，image-2 使用 Grok。' : undefined, onChange: value => updateDrawing({ model: value }) }),
      createElement(TextRow, { label: '默认图片尺寸', value: drawing.size, placeholder: '1024x1024', onChange: value => updateDrawing({ size: value }) }),
      drawingProvider === 'custom' && createElement(SelectRow<'auto' | 'images' | 'chat'>, { label: '生成协议', value: drawing.protocol, open: openSelectMenu === '生成协议', onToggle: () => setOpenSelectMenu(openSelectMenu === '生成协议' ? null : '生成协议'), onClose: () => setOpenSelectMenu(null), options: [
        { value: 'auto', label: '自动尝试' }, { value: 'images', label: 'Images API' }, { value: 'chat', label: 'Chat Completions' },
      ], onChange: value => updateDrawing({ protocol: value }) }),
      createElement(NumberRow, { label: '请求超时', value: Math.round(drawing.timeoutMs / 1000), minimum: 3, maximum: 600, suffix: '秒', onChange: value => updateDrawing({ timeoutMs: value * 1000 }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '表情包'),
      createElement(ToggleRow, { label: '启用表情包工具', checked: meme.enabled, onChange: value => {
        if (!value) patch('meme', { ...meme, enabled: false });
        else void enableMemeLibrary();
      } }),
      createElement(SettingRow, { label: '图库状态', help: memeStatus?.message ?? '正在检测 dsh-meme…' },
        createElement(Button, { variant: 'outline', size: 'sm', disabled: memeStatusBusy || busy || !memeStatus?.canInstall,
          onClick: () => void enableMemeLibrary() }, memeStatusBusy ? '正在安装并配置…' : memeStatus?.installed ? '配置表情包图库' : '安装并配置 dsh-meme')),
      createElement(NumberRow, { label: '每次回复发送概率', value: Math.round(meme.chance * 100), minimum: 0, maximum: 100, suffix: '%',
        onChange: value => patch('meme', { ...meme, chance: value / 100 }) }),
      createElement(TextRow, { label: '表情包图库目录', value: meme.packDir, placeholder: '留空自动检索',
        help: '留空时自动检索 DSH/meme-packs 图库。为发送表情包，请将图库目录加入上方「额外文件目录」。', onChange: value => patch('meme', { ...meme, packDir: value }) }),
      createElement(NumberRow, { label: '避免重复的近期图片数', value: meme.maxRecent, minimum: 1, maximum: 100,
        onChange: value => patch('meme', { ...meme, maxRecent: value }) }),
      createElement('div', { className: 'imqb-cfg-group-title' }, '角色提示词'),
      createElement(TextRow, { label: '角色外观设定', value: drawing.characterPrompt, multiline: true,
        onChange: value => updateDrawing({ characterPrompt: value }) }),
      createElement(TextRow, { label: '自动触发角色设定的关键词', value: drawing.characterKeywords.join('\n'), multiline: true,
        help: '每行一个关键词。绘图提示词命中任一关键词时会自动附加角色设定。',
        onChange: value => updateDrawing({ characterKeywords: value.split('\n') }) }),
    );
  }

  return layout(createElement('form', { id: formId, className: 'imqb-cfg-form', onSubmit: submit, 'aria-busy': busy },
    loadFeedback,
    createElement('fieldset', { className: 'imqb-cfg-fields', disabled: busy },
      ...tabContent,
    )),
    createElement('div', { className: 'imqb-cfg-footer' },
      createElement('p', { className: `imqb-cfg-note${result === null ? '' : result.kind === 'failed' ? ' imqb-cfg-note--error' : ' imqb-cfg-note--ok'}`, role: result?.kind === 'failed' ? 'alert' : 'status', 'aria-live': 'polite' }, message),
      createElement('div', { className: 'imqb-cfg-footer-actions' },
        pendingConfirmation.current !== null || result?.kind === 'failed' ? createElement(Button, {
          variant: 'ghost', size: 'sm', disabled: busy || loading, onClick: retry,
        }, loading ? '刷新中…' : '刷新配置') : null,
        createElement(Button, { variant: 'ghost', size: 'sm', disabled: busy || !hasChanges, onClick: () => { replaceDraft({ baseline, form: baseline }); setResult(null); setDraftNotice(null); } }, '撤销修改'),
        createElement(Button, { variant: 'primary', size: 'sm', type: 'submit', form: formId, disabled: busy || !hasChanges || invalidNewExtraRoot || invalidPersonaNames }, busy ? '保存中…' : '保存'),
      ),
    ),
  );
}
