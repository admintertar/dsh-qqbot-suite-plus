import { MESSAGE_HANDLING_MODES, type MessageHandlingMode } from '../shared/message-handling-mode.ts';
import { prepareExtraRoots, type HostPathStyle } from '../shared/extra-roots.ts';

import type { GroupMemoryConfig, AccessControlConfig, GateConfig, MemeConfig, VoiceConfig, DrawingConfig, GreetingConfig, MediaConfig, VisionConfig, SendFileConfig } from '../config.ts';

export type AccessControlWire = AccessControlConfig;
export type GateConfigWire = GateConfig;
export type MemeConfigWire = MemeConfig;
export type GreetingConfigWire = GreetingConfig;
type MediaConfigWire = MediaConfig;
type VisionConfigWire = VisionConfig;
type SendFileConfigWire = SendFileConfig;

export interface PersonaWire {
  id: string;
  name: string;
  content: string;
}

/** Keys are write-only. Reads carry a flag indicating whether a profile key exists. */
export interface VoiceConfigWire extends Omit<VoiceConfig, 'ttsApiKey' | 'asrApiKey'> {
  ttsApiKey?: string;
  ttsApiKeyConfigured?: boolean;
  asrApiKey?: string;
  asrApiKeyConfigured?: boolean;
}

export interface DrawingConfigWire extends Omit<DrawingConfig, 'apiKey'> {
  apiKey?: string;
  apiKeyConfigured?: boolean;
}

/** Optional because stored drafts written before the extended settings existed must remain loadable. */
interface OptionalObjectConfigs {
  groupMemory?: GroupMemoryConfig;
  gate?: GateConfigWire;
  meme?: MemeConfigWire;
  voice?: VoiceConfigWire;
  drawing?: DrawingConfigWire;
  greeting?: GreetingConfigWire;
  media?: MediaConfigWire;
  vision?: VisionConfigWire;
  sendFile?: SendFileConfigWire;
  proactiveDelivery?: { externalTurns: 'off' | 'c2c' | 'all' };
}

/** Settings that are persisted as one object and must merge field by field on a concurrent refresh. */
const OBJECT_EDITABLE_KEYS = new Set<keyof ConfigWire>([
  'groupMemory', 'gate', 'meme', 'voice', 'drawing', 'greeting',
  'media', 'vision', 'sendFile', 'proactiveDelivery',
]);

/** Credential secrets are never included in the browser settings response. */
export interface ConfigWire extends OptionalObjectConfigs {
  hostPathStyle?: HostPathStyle;
  accessRevision?: string;
  appId?: string;
  requireMention?: boolean;
  streaming?: boolean;
  showToolResults?: boolean;
  debug?: boolean;
  provider?: string;
  model?: string;
  preset?: string;
  groupPreset?: string;
  directProvider?: string;
  directModel?: string;
  groupProvider?: string;
  groupModel?: string;
  personas?: PersonaWire[];
  directPersonaId?: string;
  groupPersonaId?: string;
  messageHandlingMode?: MessageHandlingMode;
  access?: AccessControlWire;
  cwd?: string;
  textChunkLimit?: number;
  sessionIdleTimeout?: number;
  maxQueue?: number;
  processingTimeoutMs?: number;
  askTimeoutMs?: number;
  historyLimit?: number;
}

const EDITABLE_KEYS = ['access', 'requireMention', 'streaming', 'showToolResults', 'debug',
  'provider', 'model', 'preset', 'groupPreset', 'directProvider', 'directModel', 'groupProvider', 'groupModel', 'personas', 'directPersonaId', 'groupPersonaId', 'messageHandlingMode', 'cwd',
  'groupMemory', 'gate', 'meme', 'voice', 'drawing', 'greeting', 'textChunkLimit', 'sessionIdleTimeout', 'maxQueue',
  'processingTimeoutMs', 'askTimeoutMs', 'historyLimit', 'media', 'vision', 'sendFile', 'proactiveDelivery'] as const;
const ACCESS_KEYS = ['c2cMode', 'c2cAllow', 'groupMode', 'groupAllow', 'commandMode'] as const;

export const DEFAULT_ACCESS: AccessControlWire = {
  c2cMode: 'allowlist', c2cAllow: [], groupMode: 'allowlist', groupAllow: [], commandMode: 'allowlist',
};

function equal(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Preserve raw textarea lines while editing; normalize only the submitted snapshot. */
export function normalizeConfig(form: ConfigWire): ConfigWire {
  const out = { ...form };
  const lines = (items: string[]) => items.map(item => item.trim()).filter(Boolean);
  if (form.cwd !== undefined) out.cwd = form.cwd.trim();
  if (form.groupMemory) out.groupMemory = { ...form.groupMemory,
    extractionProvider: (form.groupMemory.extractionProvider ?? '').trim(),
    extractionModel: (form.groupMemory.extractionModel ?? '').trim() };
  if (form.access) out.access = { ...form.access, c2cAllow: [...new Set(lines(form.access.c2cAllow))], groupAllow: [...new Set(lines(form.access.groupAllow))] };
  if (form.gate) out.gate = { ...form.gate, botIds: lines(form.gate.botIds), files: { ...form.gate.files,
    adminOpenids: lines(form.gate.files.adminOpenids), approvalKeywords: lines(form.gate.files.approvalKeywords) } };
  if (form.greeting) out.greeting = { ...form.greeting, greetings: lines(form.greeting.greetings) };
  if (form.drawing) out.drawing = { ...form.drawing, characterKeywords: lines(form.drawing.characterKeywords) };
  if (form.sendFile) out.sendFile = { ...form.sendFile, extraRoots: prepareExtraRoots(form.sendFile.extraRoots, form.sendFile.extraRoots, form.hostPathStyle).roots };
  delete out.hostPathStyle;
  return out;
}

/** Build the writable difference; account and unrecognized response fields are never submitted. */
export function configPatch(baseline: ConfigWire, form: ConfigWire): Partial<ConfigWire> {
  const changed: Partial<ConfigWire> = {};
  for (const key of EDITABLE_KEYS) {
    if (key === 'voice' && form.voice !== undefined) {
      const { ttsApiKeyConfigured: _tts, asrApiKeyConfigured: _asr, ...voice } = form.voice;
      const { ttsApiKeyConfigured: _baseTts, asrApiKeyConfigured: _baseAsr, ...baseVoice } = baseline.voice ?? {};
      if (!equal(voice, baseVoice)) {
        Object.assign(changed, { voice });
      }
    } else if (key === 'drawing' && form.drawing !== undefined) {
      const { apiKeyConfigured: _apiKey, ...drawing } = form.drawing;
      const { apiKeyConfigured: _baseApiKey, ...baseDrawing } = baseline.drawing ?? {};
      if (!equal(drawing, baseDrawing)) {
        Object.assign(changed, { drawing });
      }
    } else if (!equal(form[key], baseline[key])) Object.assign(changed, { [key]: form[key] });
  }
  return changed;
}

export function isConfigDirty(baseline: ConfigWire, form: ConfigWire): boolean {
  return Object.keys(configPatch(baseline, form)).length > 0;
}

/**
 * 设置页把「提供方」「模型」合并成一个输入项，值为 `provider/model`。
 * 只有提供方时保留尾部斜杠（`provider/`），便于继续输入模型名。
 */
export function modelRefOf(form: ConfigWire): string {
  const provider = form.provider ?? '';
  return provider === '' ? form.model ?? '' : `${provider}/${form.model ?? ''}`;
}

/**
 * 拆回宿主配置的两个键。不含斜杠时视为模型 id（提供方继承 DSH 默认），
 * 空值则两者都继承；模型 id 自身可含斜杠（如 openrouter 的 `deepseek/deepseek-chat`）。
 */
export function parseModelRef(ref: string): { provider: string; model: string } {
  const trimmed = ref.trim();
  const slash = trimmed.indexOf('/');
  return slash > 0
    ? { provider: trimmed.slice(0, slash), model: trimmed.slice(slash + 1) }
    : { provider: '', model: trimmed };
}

/** Refresh untouched fields while preserving local edits, including individual access fields. */
export function rebaseConfig(baseline: ConfigWire, form: ConfigWire, incoming: ConfigWire): ConfigWire {
  const rebased = { ...incoming };
  for (const key of EDITABLE_KEYS) {
    if (key !== 'access' && !OBJECT_EDITABLE_KEYS.has(key) && !equal(form[key], baseline[key])) {
      Object.assign(rebased, { [key]: form[key] });
    }
  }
  if (form.access !== undefined && !equal(form.access, baseline.access)) {
    const access = { ...(incoming.access ?? DEFAULT_ACCESS) };
    for (const key of ACCESS_KEYS) {
      if (!equal(form.access[key], baseline.access?.[key])) Object.assign(access, { [key]: form.access[key] });
    }
    rebased.access = access;
  }
  for (const key of EDITABLE_KEYS) {
    if (OBJECT_EDITABLE_KEYS.has(key)) {
      const currentValue = form[key];
      const oldValue = baseline[key];
      if (currentValue === undefined || equal(currentValue, oldValue)) continue;
      Object.assign(rebased, { [key]: rebaseObject(oldValue, currentValue, incoming[key]) });
    }
  }
  return rebased;
}

function rebaseObject(baseline: unknown, form: unknown, incoming: unknown): unknown {
  if (baseline === null || form === null || incoming === null
    || typeof baseline !== 'object' || typeof form !== 'object' || typeof incoming !== 'object'
    || Array.isArray(baseline) || Array.isArray(form) || Array.isArray(incoming)) return form;
  const result = { ...incoming as Record<string, unknown> };
  const original = baseline as Record<string, unknown>;
  const edited = form as Record<string, unknown>;
  for (const [key, value] of Object.entries(edited)) {
    if (equal(value, original[key])) continue;
    result[key] = key in original && key in result ? rebaseObject(original[key], value, result[key]) : value;
  }
  return result;
}

/** A saved draft contains only the settings edited by this tab, never credentials. */
export interface ConfigDraft {
  baseline: ConfigWire;
  form: ConfigWire;
}

/** Pick the supported fields so stored browser drafts cannot retain a future secret response field. */
export function configDraft(baseline: ConfigWire, form: ConfigWire): ConfigDraft {
  const pick = (source: ConfigWire): ConfigWire => {
    const value: ConfigWire = {};
    if (source.appId !== undefined) value.appId = source.appId;
    if (source.accessRevision !== undefined) value.accessRevision = source.accessRevision;
    for (const key of EDITABLE_KEYS) {
      if (source[key] === undefined) continue;
      if (key !== 'voice' && key !== 'drawing') Object.assign(value, { [key]: source[key] });
    }
    if (source.hostPathStyle !== undefined) value.hostPathStyle = source.hostPathStyle;
    if (source.voice !== undefined) {
      const { ttsApiKey: _tts, asrApiKey: _asr, ...voice } = source.voice;
      value.voice = voice;
    }
    if (source.drawing !== undefined) {
      const { apiKey: _apiKey, ...drawing } = source.drawing;
      value.drawing = drawing;
    }
    return value;
  };
  return { baseline: pick(baseline), form: pick(form) };
}

/** Ignore malformed tab storage instead of rendering unchecked field values. */
export function parseConfigDraft(value: unknown): ConfigDraft | undefined {
  const validConfig = (candidate: unknown): candidate is ConfigWire => {
    if (candidate === null || typeof candidate !== 'object') return false;
    const fields = candidate as Record<string, unknown>;
    for (const key of ['appId', 'accessRevision', 'provider', 'model', 'preset', 'groupPreset', 'directProvider', 'directModel', 'groupProvider', 'groupModel', 'directPersonaId', 'groupPersonaId', 'cwd']) {
      if (fields[key] !== undefined && typeof fields[key] !== 'string') return false;
    }
    for (const key of ['requireMention', 'streaming', 'showToolResults', 'debug']) {
      if (fields[key] !== undefined && typeof fields[key] !== 'boolean') return false;
    }
    if (fields.personas !== undefined) {
      if (!Array.isArray(fields.personas) || fields.personas.length > 50) return false;
      const ids = new Set<string>();
      const names = new Set<string>();
      for (const persona of fields.personas) {
        if (persona === null || typeof persona !== 'object' || Array.isArray(persona)) return false;
        const item = persona as Record<string, unknown>;
        if (typeof item.id !== 'string' || item.id.length === 0 || item.id.length > 64
          || typeof item.name !== 'string' || item.name.trim().length === 0 || item.name.length > 80
          || typeof item.content !== 'string' || item.content.length > 20_000
          || ids.has(item.id) || names.has(item.name.trim())) return false;
        ids.add(item.id);
        names.add(item.name.trim());
      }
      for (const key of ['directPersonaId', 'groupPersonaId']) {
        const selectedId = fields[key];
        if (selectedId !== undefined && (typeof selectedId !== 'string' || (selectedId !== '' && !ids.has(selectedId)))) return false;
      }
    } else if (fields.directPersonaId !== undefined || fields.groupPersonaId !== undefined) {
      if ((fields.directPersonaId !== undefined && fields.directPersonaId !== '')
        || (fields.groupPersonaId !== undefined && fields.groupPersonaId !== '')) return false;
    }
    for (const key of ['groupMemory', 'gate', 'meme', 'voice', 'drawing', 'greeting', 'media', 'vision', 'sendFile', 'proactiveDelivery']) {
      if (fields[key] !== undefined && (fields[key] === null || typeof fields[key] !== 'object' || Array.isArray(fields[key]))) return false;
    }
    if (fields.sendFile !== undefined) {
      const roots = (fields.sendFile as Record<string, unknown>).extraRoots;
      if (!Array.isArray(roots) || !roots.every(entry => typeof entry === 'string')) return false;
    }
    for (const key of ['textChunkLimit', 'sessionIdleTimeout', 'maxQueue', 'processingTimeoutMs', 'askTimeoutMs', 'historyLimit']) {
      if (fields[key] !== undefined && typeof fields[key] !== 'number') return false;
    }
    if (fields.messageHandlingMode !== undefined
      && !MESSAGE_HANDLING_MODES.includes(String(fields.messageHandlingMode) as MessageHandlingMode)) return false;
    if (fields.access !== undefined) {
      if (fields.access === null || typeof fields.access !== 'object') return false;
      const access = fields.access as Record<string, unknown>;
      for (const key of ['c2cMode', 'groupMode']) {
        if (!['open', 'allowlist', 'disabled'].includes(String(access[key]))) return false;
      }
      if (access.commandMode !== undefined && (typeof access.commandMode !== 'string' || !['open', 'allowlist', 'disabled'].includes(access.commandMode))) return false;
      for (const key of ['c2cAllow', 'groupAllow']) {
        if (!Array.isArray(access[key]) || !access[key].every((entry: unknown) => typeof entry === 'string')) return false;
      }
    }
    return true;
  };
  if (value === null || typeof value !== 'object') return undefined;
  const stored = value as Record<string, unknown>;
  return validConfig(stored.baseline) && validConfig(stored.form)
    ? configDraft(stored.baseline, stored.form)
    : undefined;
}
