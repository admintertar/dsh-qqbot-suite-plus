import { getScopePeer, sendMarkdownChunked } from "../shared/index.js";
const USAGE = '用法: /model provider/model [推理强度]\n示例: /model deepseek-official/deepseek-v4-flash high';
function groupByProvider(models) {
    const groups = new Map();
    for (const entry of models) {
        const group = groups.get(entry.provider) ?? { provider: entry.provider, models: [] };
        if (entry.providerName !== undefined)
            group.name = entry.providerName;
        group.models.push(entry);
        groups.set(entry.provider, group);
    }
    return [...groups.values()];
}
function providerTitle(group) {
    return group.name === undefined ? group.provider : group.name + ' (' + group.provider + ')';
}
function routeText(route) {
    return route.provider + '/' + route.model
        + (route.reasoningEffort === undefined ? '' : '，推理强度 ' + route.reasoningEffort);
}
function switchedMessage(route, outcome) {
    switch (outcome.kind) {
        case 'in-place':
            return '✅ 模型已切换: ' + routeText(route) + '\n对下一条消息生效，对话上下文保留。';
        case 'fork':
            return '✅ 模型已切换: ' + routeText(route) + '\n会话已重建以应用新模型，历史已保留；进行中的任务已被中止。';
        case 'reset':
            return '✅ 模型偏好已保存: ' + routeText(route) + '\n当前会话已重置，下一条消息会新建会话并使用新模型。';
        case 'deferred':
            return '✅ 模型偏好已保存: ' + routeText(route) + '\n下一条消息起使用新模型。';
        case 'persistence-failed':
            return '⚠️ 模型偏好写入失败: ' + routeText(route) + '\n模型未切换，请检查插件数据目录权限后重试。';
        case 'unrecorded':
            return '⚠️ 模型偏好已保存: ' + routeText(route) + '\n但新模型未能写入当前会话，接下来可能仍使用旧模型。';
    }
}
export function modelCommand({ manager, config }) {
    return {
        name: 'model',
        category: 'agent',
        scope: 'all',
        description: '查看或切换模型（用法: /model [provider/model [推理强度]]）',
        handler: async (cmdCtx) => {
            const { scope, peerId } = getScopePeer(cmdCtx);
            const args = (cmdCtx.command?.raw ?? '').trim();
            if (!args) {
                const current = manager.getEffectiveModel(scope, peerId);
                const catalog = await manager.listModelCatalog();
                const models = catalog.models;
                let currentDisplay = '宿主默认配置';
                if (current) {
                    const matched = models.find(entry => entry.provider === current.provider && entry.id === current.model);
                    currentDisplay = (matched?.name ?? current.model) + ' (' + current.provider + ')';
                }
                const lines = ['### 🤖 模型配置', '', '**当前模型:** ' + currentDisplay];
                if (current !== undefined) {
                    const info = await manager.listReasoningEfforts(current);
                    if (info !== undefined && info.efforts.length > 0) {
                        const effortId = current.reasoningEffort ?? info.defaultEffort;
                        const effortName = effortId === undefined
                            ? '模型默认'
                            : info.efforts.find(entry => entry.id === effortId)?.name ?? effortId;
                        const modelPath = current.provider + '/' + current.model;
                        lines.push('**推理强度:** ' + effortName, '', '**可切换的推理强度（点击切换）:**');
                        for (const effort of info.efforts) {
                            lines.push('<qqbot-cmd-input text="/model ' + modelPath + ' ' + effort.id
                                + '" show="/model ' + effort.name + '"/>');
                        }
                    }
                }
                if (models.length > 0) {
                    lines.push('', '**可用模型（点击切换）:**');
                    for (const group of groupByProvider(models)) {
                        lines.push('', '**' + providerTitle(group) + '**');
                        for (const entry of group.models) {
                            const modelPath = entry.provider + '/' + entry.id;
                            lines.push('<qqbot-cmd-input text="/model ' + modelPath + '" show="/model '
                                + (entry.name ?? modelPath) + '"/>');
                        }
                    }
                }
                lines.push('', '手动指定 /model provider/model [推理强度]，恢复范围默认模型 /model reset');
                await sendMarkdownChunked(cmdCtx, lines.join('\n'), config.textChunkLimit);
                return { kind: 'noop' };
            }
            if (args === 'reset' || args === 'default') {
                const result = await manager.clearModelOverride(scope, peerId);
                if (result === 'persistence-failed') {
                    return '⚠️ 模型偏好清除失败，当前模型未切换。请检查插件数据目录权限后重试。';
                }
                return '已恢复跟随当前聊天范围的默认模型。';
            }
            const [target, effortArg, ...extra] = args.split(/\s+/);
            if (target === undefined || extra.length > 0)
                return USAGE;
            let provider;
            let model;
            if (target.includes('/')) {
                const parts = target.split('/');
                provider = parts[0] ?? '';
                model = parts.slice(1).join('/');
            }
            else {
                const current = manager.getEffectiveModel(scope, peerId);
                provider = current?.provider ?? 'deepseek-official';
                model = target;
            }
            if (!provider || !model)
                return USAGE;
            const route = effortArg === undefined
                ? { provider, model }
                : { provider, model, reasoningEffort: effortArg };
            const catalog = await manager.listModelCatalog();
            if (catalog.complete && catalog.models.length > 0
                && !catalog.models.some(entry => entry.provider === provider && entry.id === model)) {
                return '⚠️ 模型不可用: ' + provider + '/' + model + '，未切换。\n用 /model 查看可用模型列表。';
            }
            if (route.reasoningEffort !== undefined) {
                const info = await manager.listReasoningEfforts(route);
                if (info === undefined) {
                    return '⚠️ 无法确认 ' + provider + '/' + model + ' 支持哪些推理强度，未切换。\n可以不带推理强度重试: /model ' + provider + '/' + model;
                }
                const selected = info.efforts.find(entry => entry.id === route.reasoningEffort || entry.name === route.reasoningEffort);
                if (selected === undefined) {
                    const supported = info.efforts.length === 0
                        ? '该模型不支持调节推理强度'
                        : '可选: ' + info.efforts.map(entry => entry.id).join(', ');
                    return '⚠️ 推理强度不可用: ' + route.reasoningEffort + '\n' + supported + '。';
                }
                route.reasoningEffort = selected.id;
            }
            try {
                const outcome = await manager.setModelOverride(scope, peerId, route);
                return switchedMessage(route, outcome);
            }
            catch (error) {
                return '⚠️ 模型偏好已保存: ' + routeText(route) + '\n但切换当前会话失败: '
                    + (error instanceof Error ? error.message : String(error));
            }
        },
    };
}
//# sourceMappingURL=model.js.map