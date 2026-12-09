import { getScopePeer, sendMarkdownChunked } from "../shared/index.js";
function escapeMarkdown(value) {
    return value.replace(/[\\`*_{}[\]()#+.!|>-]/g, '\\$&');
}
/** User-managed facts and relationship state for the current QQ identity scope. */
export function profileCommand({ manager, config }) {
    return {
        name: 'bot-profile',
        category: 'qqbot',
        scope: 'all',
        description: '查看和管理自己的关系资料',
        usage: [
            '/bot-profile',
            '/bot-profile set 名称=内容',
            '/bot-profile delete 名称',
            '/bot-profile clear',
            '/bot-profile status 状态',
            '/bot-profile status reset',
        ].join('\n'),
        handler: async (cmdCtx) => {
            const { scope, peerId } = getScopePeer(cmdCtx);
            const senderId = cmdCtx.message.senderId;
            const args = (cmdCtx.command?.raw ?? '').trim();
            const store = manager.personalRelationships;
            if (!args) {
                const profile = store.get(scope, peerId, senderId);
                const lines = ['### 我的关系资料', ''];
                if (profile.relationship)
                    lines.push(`**互动状态：** ${escapeMarkdown(profile.relationship.value)}（更新于 ${new Date(profile.relationship.updatedAt).toLocaleString()}）`);
                if (profile.facts.length) {
                    lines.push('', ...profile.facts.map(fact => `- **${escapeMarkdown(fact.label)}：** ${escapeMarkdown(fact.value)}（更新于 ${new Date(fact.updatedAt).toLocaleString()}）`));
                }
                else if (!profile.relationship) {
                    lines.push('还没有保存资料。可以用 `/bot-profile set 名称=内容` 添加。');
                }
                lines.push('', '当前资料只用于本私聊，或当前群中的本人发言。', '使用 `/bot-profile clear` 删除资料，使用 `/bot-profile status reset` 重置互动状态。');
                await sendMarkdownChunked(cmdCtx, lines.join('\n'), config.textChunkLimit);
                return { kind: 'noop' };
            }
            const [action, ...parts] = args.split(/\s+/);
            const rest = parts.join(' ').trim();
            if (action === 'set') {
                const separator = rest.indexOf('=');
                if (separator < 1)
                    return '用法：/bot-profile set 名称=内容';
                const fact = store.setFact(scope, peerId, senderId, rest.slice(0, separator), rest.slice(separator + 1));
                return `已保存「${fact.label}」资料。`;
            }
            if (action === 'delete') {
                if (!rest)
                    return '用法：/bot-profile delete 名称';
                return store.deleteFact(scope, peerId, senderId, rest) ? `已删除「${rest}」资料。` : `没有找到「${rest}」资料。`;
            }
            if (action === 'clear') {
                const cleared = store.clearAll(scope, peerId, senderId);
                return cleared.facts || cleared.relationship ? '已清除当前会话范围内的关系资料和互动状态。' : '当前没有可清除的关系资料。';
            }
            if (action === 'status') {
                if (rest === 'reset')
                    return store.clearRelationship(scope, peerId, senderId) ? '已重置互动状态。' : '当前没有设置互动状态。';
                if (!rest)
                    return '用法：/bot-profile status 状态，或 /bot-profile status reset';
                store.setRelationship(scope, peerId, senderId, rest);
                return `互动状态已设置为「${rest}」。`;
            }
            return '用法：/bot-profile、/bot-profile set 名称=内容、/bot-profile delete 名称、/bot-profile clear、/bot-profile status 状态';
        },
    };
}
//# sourceMappingURL=profile.js.map