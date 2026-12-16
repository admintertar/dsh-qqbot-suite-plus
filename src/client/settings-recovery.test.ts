import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ACCOUNT_METHODS, CONFIG_METHODS, ACCOUNT_RPC_ENDPOINT, CONFIG_RPC_ENDPOINT, RPC_ERROR_CODES } from '../shared/rpc-protocol.ts';
import type { PairChallenge } from '../shared/pairing-protocol.ts';
import type { ConfigWire } from './config-form-state.ts';
import { ConfigPanel } from './config-panel.ts';
import type { ComboboxOption } from './combobox-field.ts';
import { PairClaimPanel } from './qq-pairing.ts';
import { RpcError } from './rpc.ts';
import { QQBotView } from './views.ts';
import type { BindSnapshot } from './store.ts';

type Dependencies = readonly unknown[];
type Effect = () => void | (() => void);
type Update = (value: unknown) => unknown;
interface Hooks {
  useState(initial: unknown): [unknown, (update: unknown) => void];
  useRef(initial: unknown): { current: unknown };
  useCallback(callback: unknown, deps: Dependencies): unknown;
  useEffect(effect: Effect, deps: Dependencies): void;
}

const active = vi.hoisted(() => ({
  hooks: undefined as Hooks | undefined,
  bind: { state: null, gone: false, error: null } as BindSnapshot,
}));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  useState: (initial: unknown) => active.hooks!.useState(initial),
  useId: () => 'settings-form-fixture',
  useRef: (initial: unknown) => active.hooks!.useRef(initial),
  useCallback: (callback: unknown, deps: Dependencies) => active.hooks!.useCallback(callback, deps),
  useEffect: (effect: Effect, deps: Dependencies) => active.hooks!.useEffect(effect, deps),
  useSyncExternalStore: () => active.bind,
}));
vi.mock('./styles.ts', () => ({
  usePairingStyles() {},
  useConfigPanelStyles() {},
  useBindPanelStyles() {},
  installBindPanelStyles: () => () => {},
}));

// RPC 替身：按 (endpoint, method) 分发，取代旧的 global fetch 桩
const rpcBus = vi.hoisted(() => ({
  dispatch: null as null | ((endpoint: string, method: string, payload: Record<string, unknown>) => Promise<unknown>),
}));
vi.mock('./rpc.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./rpc.ts')>();
  return {
    ...actual,
    rpcCall: vi.fn(async (endpoint: string, method: string, payload: Record<string, unknown>) => {
      if (rpcBus.dispatch === null) throw new RpcError('transport/network', 'network');
      return rpcBus.dispatch(endpoint, method, payload);
    }),
  };
});

// Exercise the real component handlers and effects with a mocked RPC channel in the Node test suite.
function mount(component: () => ReactNode) {
  const state = new Map<number, unknown>();
  const refs = new Map<number, { current: unknown }>();
  const callbacks = new Map<number, { deps: Dependencies; callback: unknown }>();
  const effects = new Map<number, { deps: Dependencies; cleanup?: () => void }>();
  const queue: (() => void)[] = [];
  let index = 0;
  const sameDeps = (previous: Dependencies | undefined, current: Dependencies): boolean =>
    previous?.length === current.length && current.every((value, position) => Object.is(previous[position], value));
  const hooks: Hooks = {
    useState(initial) {
      const slot = index++;
      if (!state.has(slot)) state.set(slot, initial);
      return [state.get(slot), (update) => {
        state.set(slot, typeof update === 'function' ? (update as Update)(state.get(slot)) : update);
      }];
    },
    useRef(initial) {
      const slot = index++;
      const ref = refs.get(slot) ?? { current: initial };
      refs.set(slot, ref);
      return ref;
    },
    useCallback(callback, deps) {
      const slot = index++;
      const previous = callbacks.get(slot);
      if (previous && sameDeps(previous.deps, deps)) return previous.callback;
      callbacks.set(slot, { deps, callback });
      return callback;
    },
    useEffect(effect, deps) {
      const slot = index++;
      const previous = effects.get(slot);
      if (sameDeps(previous?.deps, deps)) return;
      queue.push(() => {
        previous?.cleanup?.();
        const cleanup = effect();
        effects.set(slot, { deps, cleanup: cleanup || undefined });
      });
    },
  };
  return () => {
    index = 0;
    active.hooks = hooks;
    try {
      const tree = component();
      for (const commit of queue.splice(0)) commit();
      return tree;
    } finally {
      active.hooks = undefined;
    }
  };
}

interface TestProps {
  anchor?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  id?: string;
  role?: string;
  className?: string;
  disabled?: boolean;
  label?: string;
  maxLength?: number;
  items?: readonly { id: string; label: ReactNode }[];
  options?: readonly ComboboxOption[];
  panelNotice?: string;
  roots?: readonly string[];
  value?: string;
  'aria-label'?: string;
  onClick?: () => void;
  onSelect?: (id: string) => void;
  onChange?: (value: string | boolean | { target: { value: string } }) => void;
  onSubmit?: (event: { preventDefault(): void }) => void;
}

function find(tree: ReactNode, predicate: (props: TestProps) => boolean): ReactElement<TestProps> | undefined {
  if (Array.isArray(tree)) {
    for (const child of tree) {
      const match = find(child, predicate);
      if (match) return match;
    }
    return undefined;
  }
  if (!isValidElement<TestProps>(tree)) return undefined;
  if (predicate(tree.props)) return tree;
  return find(tree.props.children, predicate) ?? find(tree.props.anchor, predicate) ?? find(tree.props.footer, predicate);
}

function findMenu(tree: ReactNode, label: string): ReactElement<TestProps> | undefined {
  return find(tree, props => props.items !== undefined && props.onSelect !== undefined
    && isValidElement<TestProps>(props.anchor) && props.anchor.props['aria-label'] === label);
}

function selectMenuOption(tree: ReactNode, label: string, id: string): void {
  const row = find(tree, props => props.label === label && props.onChange !== undefined);
  if (row !== undefined) {
    row.props.onChange!(id);
    return;
  }
  const menu = findMenu(tree, label)!;
  find(menu.props.anchor, props => props['aria-label'] === label)!.props.onClick!();
  menu.props.onSelect!(id);
}

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  rpcBus.dispatch = null;
});

describe('QQ settings recovery', () => {
  it('gives configuration and its nested lists a new identity on bound account changes', () => {
    const panel = (appId: string) => {
      active.bind = { state: { phase: 'bound', appId }, gone: false, error: null };
      return QQBotView() as ReactElement;
    };
    const first = panel('account-a');
    const second = panel('account-b');
    expect(first.key).not.toBeNull();
    expect(second.key).not.toBe(first.key);
    expect(first.props).toMatchObject({ appId: 'account-a', bindPhase: 'bound' });
    expect(second.props).toMatchObject({ appId: 'account-b', bindPhase: 'bound' });
    expect(panel('account-b').key).toBe(second.key);
  });

  it.each(['starting', 'waiting', 'saving'])('waits silently when config binds before the %s snapshot converges', async bindPhase => {
    vi.useFakeTimers();
    let account: string | null = null;
    rpcBus.dispatch = async (_endpoint, method) => method === CONFIG_METHODS.commands
      ? { commands: [] }
      : { config: { appId: 'account-a', model: 'model-a' } };
    const render = mount(() => ConfigPanel({ bindPhase: account === null ? bindPhase : 'bound', appId: account }));
    render();
    await vi.advanceTimersByTimeAsync(0);
    const pending = render();
    expect(find(pending, props => !!props.onSubmit)).toBeUndefined();
    expect(find(pending, props => typeof props.children === 'string' && props.children.includes('配置加载失败'))).toBeUndefined();
    expect(find(pending, props => props.children === '正在加载配置…')).toBeDefined();
    account = 'account-a';
    render();
    await vi.advanceTimersByTimeAsync(0);
    expect(find(render(), props => !!props.onSubmit)).toBeDefined();
  });

  it('refuses to display configuration read from a different bound account', async () => {
    vi.useFakeTimers();
    rpcBus.dispatch = async (_endpoint, method) => method === CONFIG_METHODS.commands
      ? { commands: [] }
      : { config: { appId: 'account-b', model: 'private-model-b' } };
    const render = mount(() => ConfigPanel({ bindPhase: 'bound', appId: 'account-a' }));
    render();
    await vi.advanceTimersByTimeAsync(5000);
    expect(find(render(), props => !!props.onSubmit)).toBeUndefined();
    expect(find(render(), props => typeof props.children === 'string' && props.children.includes('账号已变化'))).toBeDefined();
  });

  it('retries a stale config response until the newly bound account becomes active', async () => {
    vi.useFakeTimers();
    let reads = 0;
    rpcBus.dispatch = async (_endpoint, method) => {
      if (method === CONFIG_METHODS.commands) return { commands: [] };
      reads += 1;
      return { config: { appId: reads < 3 ? 'account-old' : 'account-a', model: 'model-a' } };
    };
    const render = mount(() => ConfigPanel({ bindPhase: 'bound', appId: 'account-a' }));
    render();
    await vi.advanceTimersByTimeAsync(1000);
    expect(reads).toBeGreaterThanOrEqual(3);
    expect(find(render(), props => !!props.onSubmit)).toBeDefined();
    expect(find(render(), props => typeof props.children === 'string' && props.children.includes('账号已变化'))).toBeUndefined();
  });

  it('saves with the refreshed access revision while keeping an unsaved mode edit', async () => {
    vi.useFakeTimers();
    const writes: ConfigWire[] = [];
    let config: ConfigWire = {
      appId: 'bot', accessRevision: 'initial',
      access: { c2cMode: 'allowlist', c2cAllow: ['kept', 'revoked'], groupMode: 'open', groupAllow: [], commandMode: 'open' },
    };
    rpcBus.dispatch = async (endpoint, method, payload) => {
      expect(endpoint).toBe(CONFIG_RPC_ENDPOINT);
      if (method === CONFIG_METHODS.configGet) return { config };
      expect(method).toBe(CONFIG_METHODS.configSet);
      const patch = payload as unknown as ConfigWire;
      writes.push(patch);
      if (patch.accessRevision !== config.accessRevision) {
        throw new RpcError(RPC_ERROR_CODES.configConflict, 'conflict');
      }
      config = { ...config, ...patch, accessRevision: `revision-${writes.length}` };
      if (writes.length === 1 && config.access) {
        // Another tab removes a member after the save and before the first readback.
        config = { ...config, accessRevision: 'after-revoke', access: { ...config.access, c2cAllow: ['kept'] } };
      }
      return { ok: true };
    };

    const render = mount(() => ConfigPanel({ bindPhase: 'starting' }));
    const mode = (label: string) => find(render(), props => props.label === label && !!props.onChange)!.props;
    const save = () => find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    const refresh = () => find(render(), props => props.children === '刷新配置' && !!props.onClick)!.props.onClick!();
    render();
    await vi.advanceTimersByTimeAsync(0);

    mode('斜杠命令').onChange!('disabled');
    save();
    await vi.advanceTimersByTimeAsync(3000);
    find(render(), props => props.id === 'imqq-tab-group')!.props.onClick!();
    mode('群聊访问').onChange!('disabled');
    refresh();
    render();
    await vi.advanceTimersByTimeAsync(0);
    expect(mode('群聊访问').value).toBe('disabled');

    save();
    await vi.advanceTimersByTimeAsync(0);
    expect(writes[1]).toMatchObject({
      expectedAppId: 'bot',
      accessRevision: 'after-revoke',
      access: { c2cAllow: ['kept'], groupMode: 'disabled', commandMode: 'disabled' },
    });
  });

  it('renders one merged model field and writes provider/model back as two keys', async () => {
    vi.useFakeTimers();
    const writes: ConfigWire[] = [];
    let config: ConfigWire = { appId: 'bot', provider: 'deepseek', model: 'deepseek-chat' };
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      switch (method) {
        case CONFIG_METHODS.configGet:
          return { config };
        case CONFIG_METHODS.modelOptions:
          return { providers: [], presets: [] };
        case CONFIG_METHODS.modelCatalog:
          return { providers: [{ id: 'deepseek', name: 'DeepSeek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }] };
        case CONFIG_METHODS.commands:
          return { commands: [] };
        case CONFIG_METHODS.configSet: {
          const patch = payload as unknown as ConfigWire;
          writes.push(patch);
          config = { ...config, ...patch };
          return { ok: true };
        }
        default:
          return {};
      }
    };

    const render = mount(() => ConfigPanel({ bindPhase: 'bound', appId: 'bot' }));
    const modelField = () => find(render(), props => props.id === 'imqq-model')!.props;
    render();
    await vi.advanceTimersByTimeAsync(0);

    expect(modelField().value).toBe('deepseek/deepseek-chat');
    expect(find(render(), props => props.label === '模型提供方')).toBeUndefined();

    modelField().onChange!('openai/gpt-4o');
    find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);

    expect(writes[0]).toMatchObject({ expectedAppId: 'bot', provider: 'openai', model: 'gpt-4o' });
  });

  it.each(['available', 'unavailable'])('sets and clears only the visual model when the catalog is %s', async catalog => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    const previous = {
      enabled: true, provider: 'old-provider', model: 'old-vision', defaultPrompt: 'Keep this prompt',
      maxBytes: 8 * 1024 * 1024, maxTokens: 512, timeoutMs: 60_000,
    };
    let config: ConfigWire = {
      appId: 'bot', provider: 'chat-provider', model: 'chat-model',
      directProvider: 'private-provider', directModel: 'private-model',
      groupProvider: 'group-provider', groupModel: 'group-model',
      vision: previous,
    };
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      switch (method) {
        case CONFIG_METHODS.configGet:
          return { config };
        case CONFIG_METHODS.modelOptions:
          return { providers: [], presets: [] };
        case CONFIG_METHODS.modelCatalog: {
          if (catalog === 'unavailable') throw new RpcError('transport/network', 'catalog unavailable');
          return { providers: [{ id: 'vision-provider', name: 'Vision Provider', models: [
            { id: 'custom/path', name: 'Vision', inputModalities: ['text', 'image'] },
          ] }] };
        }
        case CONFIG_METHODS.commands:
          return { commands: [] };
        case CONFIG_METHODS.configSet: {
          writes.push(payload as Record<string, unknown>);
          config = { ...config, ...payload as ConfigWire };
          return { ok: true };
        }
        default:
          return {};
      }
    };

    const render = mount(() => ConfigPanel({ bindPhase: 'bound', appId: 'bot' }));
    const visualModel = () => find(render(), props => props.id === 'imqq-vision-model')!.props;
    const save = () => find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    render();
    await vi.advanceTimersByTimeAsync(0);
    expect(visualModel().value).toBe('old-provider/old-vision');
    if (catalog === 'available') {
      const choice = visualModel().options![0]!;
      expect(choice.hint).toBe('vision-provider/custom/path · 支持图片');
      visualModel().onChange!(choice.value);
    } else {
      expect(visualModel().panelNotice).toContain('候选加载失败');
      visualModel().onChange!('vision-provider/custom/path');
    }
    save();
    await vi.advanceTimersByTimeAsync(0);
    visualModel().onChange!('');
    save();
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toEqual([
      { expectedAppId: 'bot', vision: { ...previous, provider: 'vision-provider', model: 'custom/path' } },
      { expectedAppId: 'bot', vision: { ...previous, provider: '', model: '' } },
    ]);
  });

  it('saves independent TTS and ASR presets from the voice tab', async () => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    let config: ConfigWire = {};
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configSet) {
        writes.push(payload);
        config = { ...config, ...payload };
      }
      return { config };
    };
    const render = mount(() => ConfigPanel());
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), p => p.id === 'imqq-tab-voice')!.props.onClick!();
    const select = (label: string, value: string) => find(render(), p => p.label === label)!.props.onChange!(value);
    select('合成供应商', 'aliyun-token-plan');
    select('识别供应商', 'fish-audio');
    find(render(), p => !!p.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toHaveLength(1);
    expect(writes[0]?.voice).toMatchObject({ ttsProvider: 'aliyun-token-plan', ttsProtocol: 'aliyun-token-plan',
      ttsModel: 'qwen-audio-3.0-tts-plus', ttsVoice: 'longanhuan_v3.6', asrProvider: 'fish-audio', asrModel: 'transcribe-1' });
  });

  it('saves an independent memory extraction model from the group tab', async () => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    let config: ConfigWire = {};
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configSet) { writes.push(payload); config = { ...config, ...payload }; return { ok: true }; }
      return { config };
    };
    const render = mount(() => ConfigPanel());
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), props => props.id === 'imqq-tab-group')!.props.onClick!();
    find(render(), props => props.label === '启用群记忆')!.props.onChange!(true);
    const model = find(render(), props => props.label === '提取记忆模型');
    expect(model?.props.value).toBe('');
    model!.props.onChange!('magpie/auto/gpt-6.2-sol');
    find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes[0]?.groupMemory).toMatchObject({ extractionProvider: 'magpie', extractionModel: 'auto/gpt-6.2-sol' });
  });

  it('shows memory and chatter settings only while their features are enabled', async () => {
    vi.useFakeTimers();
    rpcBus.dispatch = async (_endpoint, method) => method === CONFIG_METHODS.configGet ? { config: {} } : { commands: [] };
    const render = mount(() => ConfigPanel());
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), props => props.id === 'imqq-tab-group')!.props.onClick!();

    const label = (name: string) => find(render(), props => props.label === name);
    const memoryRows = ['提取记忆模型', '记忆文件夹', '立即整理条数', '待整理队列大小', '整理间隔'];
    const chatterRows = ['接话概率', '防抖合并时间', '最小回复间隔', '每小时回复上限', '每天回复上限', '过滤无效短消息'];
    expect(memoryRows.some(name => label(name) !== undefined)).toBe(false);
    expect(chatterRows.every(name => label(name) !== undefined)).toBe(true);

    label('启用群记忆')!.props.onChange!(true);
    expect(memoryRows.every(name => label(name) !== undefined)).toBe(true);
    label('启用群记忆')!.props.onChange!(false);
    expect(memoryRows.some(name => label(name) !== undefined)).toBe(false);

    label('启用群聊频控')!.props.onChange!(false);
    expect(chatterRows.some(name => label(name) !== undefined)).toBe(false);
    expect(label('机器人附加 ID')).toBeDefined();
    expect(label('合并转发仅处理文字')).toBeDefined();
    expect(label('暂存消息上限')).toBeDefined();

    label('启用群聊频控')!.props.onChange!(true);
    expect(chatterRows.every(name => label(name) !== undefined)).toBe(true);
  });

  it('saves drawing supplier presets using only fields supported by the drawing schema', async () => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    let config: ConfigWire = {};
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configSet) {
        writes.push(payload);
        config = { ...config, ...payload };
      }
      return { config };
    };
    const render = mount(() => ConfigPanel());
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), p => p.id === 'imqq-tab-drawing')!.props.onClick!();
    find(render(), p => p.label === '绘画供应商')!.props.onChange!('pipi');
    find(render(), p => p.label === 'API 密钥')!.props.onChange!('drawing-key');
    find(render(), p => !!p.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toHaveLength(1);
    expect(writes[0]?.drawing).toMatchObject({ baseUrl: 'https://img.pipiwangcom.com/api/v1', model: 'image-1', protocol: 'images', apiKey: 'drawing-key' });
    expect(writes[0]?.drawing).not.toHaveProperty('provider');
  });

  it('installs and configures dsh-meme when enabling the meme tool', async () => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    const packDir = 'C:/profile/node_modules/dsh-meme/memes/dafeiyu-001';
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.memeStatus) return {
        status: { installed: false, canInstall: true, packDir: '', imageCount: 0, message: '将自动安装 dsh-meme' },
      };
      if (method === CONFIG_METHODS.memePrepare) return {
        status: { installed: true, canInstall: true, packDir, imageCount: 24, message: '图库配置已填入' },
      };
      if (method === CONFIG_METHODS.configSet) { writes.push(payload); return { ok: true }; }
      if (method === CONFIG_METHODS.configGet) return { config: { appId: 'bot', meme: { enabled: false, packDir: '', chance: 0.6, maxRecent: 3 }, sendFile: { restrictPaths: true, extraRoots: [], sendPresentedFiles: true, maxFiles: 4 } } };
      return { config: { appId: 'bot' } };
    };
    const render = mount(() => ConfigPanel({ bindPhase: 'bound', appId: 'bot' }));
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), props => props.id === 'imqq-tab-drawing')!.props.onClick!();
    find(render(), props => props.label === '启用表情包工具')!.props.onChange!(true);
    await vi.advanceTimersByTimeAsync(0);
    const meme = find(render(), props => props.label === '表情包图库目录');
    expect(meme?.props.value).toBe(packDir);
    find(render(), props => props.children === '保存')!.props.onClick?.();
    find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes[0]?.meme).toMatchObject({ enabled: true, packDir });
    expect(writes[0]?.sendFile).toMatchObject({ extraRoots: [packDir] });
  });

  it('edits extra send roots one at a time and keeps them as an array', async () => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    let config: ConfigWire = {
      appId: 'bot',
      hostPathStyle: 'posix',
      sendFile: { restrictPaths: true, extraRoots: ['legacy-relative', '~/legacy'], sendPresentedFiles: true, maxFiles: 4 },
    };
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configGet) return { config };
      writes.push(payload);
      config = { ...config, ...payload };
      return { ok: true };
    };
    const render = mount(() => ConfigPanel({ bindPhase: 'waiting' }));
    render();
    await vi.advanceTimersByTimeAsync(0);

    const rootsList = () => {
      const row = find(render(), props => props.roots !== undefined)!;
      const component = row.type as (props: TestProps) => ReactNode;
      return component(row.props);
    };
    const edit = (row: number, value: string) => find(rootsList(), props => props['aria-label'] === `额外文件目录 ${row}`)!
      .props.onChange!({ target: { value } });
    edit(2, 'D:\\wrong-host');
    expect(find(rootsList(), props => props.id === 'imqq-extra-root-1-error')?.props.children).toContain('宿主上的绝对路径');
    expect(find(render(), props => props.children === '保存')?.props.disabled).toBe(true);
    find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toHaveLength(0);

    edit(2, '~/updated\t');
    expect(find(rootsList(), props => props.id === 'imqq-extra-root-1-error')?.props.children).toContain('控制字符');
    edit(2, '~/updated');
    find(rootsList(), props => props.children === '添加目录')!.props.onClick!();
    edit(3, ' /mnt/shared ');
    find(rootsList(), props => props['aria-label'] === '删除额外文件目录 2')!.props.onClick!();
    find(rootsList(), props => props.children === '添加目录')!.props.onClick!();
    expect(find(render(), props => props.children === '保存')?.props.disabled).toBe(true);
    expect(find(rootsList(), props => props.id === 'imqq-extra-root-2-error')?.props.children).toContain('请输入目录路径');
    find(rootsList(), props => props['aria-label'] === '删除额外文件目录 3')!.props.onClick!();
    expect(find(render(), props => props.children === '保存')?.props.disabled).toBe(false);

    find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes[0]?.sendFile).toMatchObject({ extraRoots: ['legacy-relative', '/mnt/shared'] });
    expect(writes[0]).not.toHaveProperty('hostPathStyle');
  });

  it('keeps edits across settings tabs and saves them together', async () => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    let config: ConfigWire = {
      personas: [{ id: 'group-role', name: '群聊角色', content: '回答群成员' }],
      directPersonaId: '',
      groupPersonaId: '',
    };
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configGet) return { config };
      writes.push(payload);
      config = { ...config, ...payload };
      return { ok: true };
    };
    const render = mount(() => ConfigPanel({ bindPhase: 'waiting' }));
    render();
    await vi.advanceTimersByTimeAsync(0);
    const tabs = find(render(), props => props.id === 'imqq-tab-basic');
    expect(tabs?.props.children).toBe('基本设置');
    const tab = (id: string) => find(render(), p => p.id === `imqq-tab-${id}`)!.props.onClick!();
    const field = (label: string) => find(render(), p => p.label === label);
    field('Agent 工作目录')!.props.onChange!('~/suite');
    tab('private');
    field('问候语')!.props.onChange!('你好\n晚安');
    tab('group');
    expect(field('问候语')).toBeUndefined();
    selectMenuOption(render(), '群聊人设', 'group-role');
    tab('voice');
    field('音色')!.props.onChange!('new-voice');
    tab('drawing');
    field('默认图片尺寸')!.props.onChange!('768x768');
    tab('private');
    expect(field('问候语')?.props.value).toBe('你好\n晚安');
    expect(writes).toEqual([]);
    find(render(), p => !!p.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({ cwd: '~/suite', greeting: { greetings: ['你好', '晚安'] }, groupPersonaId: 'group-role', voice: { ttsVoice: 'new-voice' }, drawing: { size: '768x768' } });
    expect(writes[0]).not.toHaveProperty('access');
  });

  it('explains relationship profile and review commands in its settings tab', async () => {
    vi.useFakeTimers();
    let config: ConfigWire = { appId: 'bot' };
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configGet) return { config };
      if (method === CONFIG_METHODS.commands) return { commands: [{ name: 'bot-profile', aliases: [], description: '查看自己的关系资料', category: 'qqbot', scope: 'c2c' }] };
      if (method === CONFIG_METHODS.modelOptions) return { providers: [], presets: [] };
      if (method === CONFIG_METHODS.modelCatalog) return { providers: [] };
      if (method === CONFIG_METHODS.memeStatus) return { status: { installed: true, canInstall: false, packDir: '', imageCount: 0, message: '' } };
      if (method === CONFIG_METHODS.configSet) {
        config = { ...config, ...(payload as ConfigWire) };
        return { ok: true };
      }
      throw new Error(`Unexpected settings call: ${method}`);
    };

    const render = mount(() => ConfigPanel({ bindPhase: 'bound', appId: 'bot' }));
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), props => props.id === 'imqq-tab-relationship')!.props.onClick!();
    render();

    const labels = (tree: ReactNode): string[] => {
      if (Array.isArray(tree)) return tree.flatMap(labels);
      if (typeof tree === 'string') return [tree];
      if (!isValidElement(tree)) return [];
      return [...labels(tree.props.children), ...labels(tree.props.anchor)];
    };
    const copy = labels(render()).join('\n');
    expect(copy).toContain('个人关系资料');
    expect(copy).toContain('/bot-profile');
    expect(copy).toContain('/bot-profile proposals on');
    expect(copy).toContain('/bot-profile style on');
    expect(copy).toContain('仅支持 QQ 私聊');
    expect(copy).toContain('群聊公共记忆');
    expect(copy).toContain('其他斜杠命令仍受命令白名单设置控制');
  });

  it('creates, edits, selects and saves a reusable persona', async () => {
    vi.useFakeTimers();
    const writes: Record<string, unknown>[] = [];
    let config: ConfigWire = { personas: [], directPersonaId: '', groupPersonaId: '' };
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configGet) return { config };
      writes.push(payload);
      config = { ...config, ...payload };
      return { ok: true };
    };
    const render = mount(() => ConfigPanel({ bindPhase: 'waiting' }));
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), props => props.id === 'imqq-tab-persona')!.props.onClick!();
    find(render(), props => props.children === '新建人设')!.props.onClick!();
    const personaId = findMenu(render(), '当前编辑的人设')!.props.items![0]!.id;
    let field = find(render(), props => props.label === '人设名称')!;
    expect(field.props.value).toBe('人设 1');
    field.props.onChange!('小鲸');
    field = find(render(), props => props.label === '人设内容')!;
    expect(field.props.maxLength).toBe(20_000);
    field.props.onChange!('温柔但不黏人');
    find(render(), props => props.id === 'imqq-tab-private')!.props.onClick!();
    selectMenuOption(render(), '私聊人设', personaId);
    find(render(), props => props.id === 'imqq-tab-group')!.props.onClick!();
    selectMenuOption(render(), '群聊人设', personaId);
    find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({ expectedAppId: null, directPersonaId: expect.any(String), groupPersonaId: expect.any(String), personas: [{ name: '小鲸', content: '温柔但不黏人' }] });
    expect(writes[0]?.directPersonaId).toBe(writes[0]?.groupPersonaId);
  });

  it('deleting a persona clears both scene selections', async () => {
    vi.useFakeTimers();
    const persona = { id: 'persona-id', name: '小鲸', content: '温柔' };
    const writes: Record<string, unknown>[] = [];
    let config: ConfigWire = { personas: [persona], directPersonaId: persona.id, groupPersonaId: persona.id };
    rpcBus.dispatch = async (_endpoint, method, payload) => {
      if (method === CONFIG_METHODS.configGet) return { config };
      writes.push(payload);
      config = { ...config, ...payload };
      return { ok: true };
    };
    const render = mount(() => ConfigPanel({ bindPhase: 'waiting' }));
    render();
    await vi.advanceTimersByTimeAsync(0);
    find(render(), props => props.id === 'imqq-tab-persona')!.props.onClick!();
    find(render(), props => props.children === '删除人设')!.props.onClick!();
    find(render(), props => !!props.onSubmit)!.props.onSubmit!({ preventDefault() {} });
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({ personas: [], directPersonaId: '', groupPersonaId: '' });
  });

  it('keeps a valid code usable through a missing endpoint and stops on a confirmed end', async () => {
    vi.useFakeTimers();
    let unavailable = false;
    const challenges: PairChallenge[] = [];
    rpcBus.dispatch = async (endpoint, method) => {
      expect(endpoint).toBe(ACCOUNT_RPC_ENDPOINT);
      if (method === ACCOUNT_METHODS.pairIssue) {
        const challenge: PairChallenge = {
          code: 'ABCDEF', purpose: 'allow-c2c', createdAt: Date.now(), expiresAt: Date.now() + 600_000, claims: [],
        };
        challenges.push(challenge);
        return { ...challenge, previousClaims: [] };
      }
      expect(method).toBe(ACCOUNT_METHODS.pairStatus);
      if (unavailable) throw new RpcError(RPC_ERROR_CODES.routeMissing, '插件重载中', true);
      return { challenges, owners: [], allowC2c: [], allowGroup: [] };
    };

    const render = mount(() => PairClaimPanel({ purpose: 'allow-c2c', title: '私聊白名单' }));
    const button = (text: string) => find(render(), props => props.children === text && !!props.onClick)!.props;
    render();
    await vi.advanceTimersByTimeAsync(0);
    button('添加').onClick!();
    await vi.advanceTimersByTimeAsync(0);
    render();
    await vi.advanceTimersByTimeAsync(0);
    expect(button('复制配对码').disabled).toBe(false);

    unavailable = true;
    await vi.advanceTimersByTimeAsync(2000);
    render();
    unavailable = false;
    await vi.advanceTimersByTimeAsync(2000);
    expect(button('复制配对码').disabled).toBe(false);

    challenges.length = 0;
    await vi.advanceTimersByTimeAsync(2000);
    render();
    expect(button('复制配对码').disabled).toBe(true);
  });
});
