import type { Context } from '@deepseek-ai/cordis';
import { mkdirSync } from 'node:fs';
import { resolveAgentCwd } from '../../shared/dirs.ts';
import type { ImQQBotConfig } from '../../config.ts';
import type { DshAgent, DshAgentHandle, DshAgentRegistry } from '../../session/types.ts';
import { MEMORY_WORKER_PRESET, registerMemoryWorker } from './worker.ts';

interface Presets {
  register(definition: unknown): Promise<() => Promise<void>>;
  mount(ctx: Context, id: string): Promise<unknown>;
  composedPreset(ctx: Context): string | undefined;
}

/** Dedicated durable Session with a preset that never exposes general-purpose tools. */
export async function createMemoryWorkerHost(
  ctx: Context, agents: DshAgentRegistry, config: ImQQBotConfig, sessionId: string,
  run: () => Promise<void>, route: () => { provider: string; model: string },
): Promise<{ resolve(): Promise<DshAgent>; dispose(): Promise<void> }> {
  const presets = ctx.get('agentPresets') as Presets;
  const unregisterPreset = await presets.register({
    id: MEMORY_WORKER_PRESET, name: 'QQ 群记忆整理',
    description: '由 QQ Bot Suite 的 Schedule 执行群记忆提取',
    plugins: [
      { name: '@deepseek-ai/dsh-tool-registry-native', useHostBase: true },
      { name: new URL('./worker.js', import.meta.url).href },
    ],
  });
  const unregister = registerMemoryWorker(sessionId, run);
  let handle: DshAgentHandle | undefined;
  let opening: Promise<DshAgent> | undefined;
  let disposed = false;
  const resolve = async (): Promise<DshAgent> => {
    if (disposed) throw new Error('群记忆整理工作会话已关闭');
    const live = agents.get(sessionId);
    if (live) {
      if (presets.composedPreset(live.ctx) !== MEMORY_WORKER_PRESET) throw new Error('群记忆工作会话预设不匹配');
      return live;
    }
    if (opening) return opening;
    opening = (async () => {
      const persistence = ctx.get('sessionPersistence') as { stat(id: string): Promise<{ header?: { agentPreset?: string } } | undefined> };
      const existing = await persistence.stat(sessionId);
      if (existing && existing.header?.agentPreset !== MEMORY_WORKER_PRESET) throw new Error('已保存的群记忆工作会话预设不匹配');
      const cwd = resolveAgentCwd(config.cwd);
      mkdirSync(cwd, { recursive: true });
      const setup = async (agentCtx: Context) => { await presets.mount(agentCtx, MEMORY_WORKER_PRESET); };
      const opened = existing ? await agents.resume({ resumeSessionId: sessionId, agentOptions: route(), setup })
        : await agents.create({ sessionId, meta: { cwd, agentPreset: MEMORY_WORKER_PRESET }, agentOptions: route(), setup });
      if (disposed) { await opened.dispose(); throw new Error('群记忆整理工作会话已关闭'); }
      handle = opened;
      const titles = opened.agent.ctx.get('sessionTitle') as { rename(session: unknown, name: string): unknown } | undefined;
      await titles?.rename(opened.agent.session, 'QQ 群记忆整理');
      return opened.agent;
    })().finally(() => { opening = undefined; });
    return opening;
  };
  return {
    resolve,
    async dispose() {
      disposed = true;
      unregister();
      if (opening) await opening.catch(() => undefined);
      try { await handle?.dispose(); }
      finally { await unregisterPreset(); }
    },
  };
}
