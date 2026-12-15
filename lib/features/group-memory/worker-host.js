import { mkdirSync } from 'node:fs';
import { resolveAgentCwd } from "../../shared/dirs.js";
import { MEMORY_WORKER_PRESET, registerMemoryWorker } from "./worker.js";
/** Dedicated durable Session with a preset that never exposes general-purpose tools. */
export async function createMemoryWorkerHost(ctx, agents, config, sessionId, run, route) {
    const presets = ctx.get('agentPresets');
    const unregisterPreset = await presets.register({
        id: MEMORY_WORKER_PRESET, name: 'QQ 群记忆整理',
        description: '由 QQ Bot Suite 的 Schedule 执行群记忆提取',
        plugins: [
            { name: '@deepseek-ai/dsh-tool-registry-native', useHostBase: true },
            { name: new URL('./worker.js', import.meta.url).href },
        ],
    });
    const unregister = registerMemoryWorker(sessionId, run);
    let handle;
    let opening;
    let disposed = false;
    const resolve = async () => {
        if (disposed)
            throw new Error('群记忆整理工作会话已关闭');
        const live = agents.get(sessionId);
        if (live) {
            if (presets.composedPreset(live.ctx) !== MEMORY_WORKER_PRESET)
                throw new Error('群记忆工作会话预设不匹配');
            return live;
        }
        if (opening)
            return opening;
        opening = (async () => {
            const persistence = ctx.get('sessionPersistence');
            const existing = await persistence.stat(sessionId);
            if (existing && existing.header?.agentPreset !== MEMORY_WORKER_PRESET)
                throw new Error('已保存的群记忆工作会话预设不匹配');
            const cwd = resolveAgentCwd(config.cwd);
            mkdirSync(cwd, { recursive: true });
            const setup = async (agentCtx) => { await presets.mount(agentCtx, MEMORY_WORKER_PRESET); };
            const opened = existing ? await agents.resume({ resumeSessionId: sessionId, agentOptions: route(), setup })
                : await agents.create({ sessionId, meta: { cwd, agentPreset: MEMORY_WORKER_PRESET }, agentOptions: route(), setup });
            if (disposed) {
                await opened.dispose();
                throw new Error('群记忆整理工作会话已关闭');
            }
            handle = opened;
            const titles = opened.agent.ctx.get('sessionTitle');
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
            if (opening)
                await opening.catch(() => undefined);
            try {
                await handle?.dispose();
            }
            finally {
                await unregisterPreset();
            }
        },
    };
}
//# sourceMappingURL=worker-host.js.map