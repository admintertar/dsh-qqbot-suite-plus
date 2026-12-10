import { getScopePeer, sendMarkdownChunked } from "../shared/index.js";
import { STYLE_PREFERENCE_OPTIONS, stylePreferenceLabel } from "../features/personal-relationships/store.js";
function escapeMarkdown(value) {
    return value.replace(/[\\`*_{}[\]()#+.!|>-]/g, '\\$&');
}
/** User-managed facts and relationship state for the current QQ identity scope. */
export function profileCommand({ manager, config }) {
    return {
        name: 'bot-profile',
        category: 'qqbot',
        selfService: true,
        scope: 'c2c',
        description: '查看和管理自己的关系资料',
        usage: [
            '/bot-profile',
            '/bot-profile set 名称=内容',
            '/bot-profile delete 名称',
            '/bot-profile clear',
            '/bot-profile status 状态',
            '/bot-profile status reset',
            '/bot-profile proposals on|off|list|accept ID|reject ID|revise ID=内容|evidence ID=依据|revoke ID',
            '/bot-profile style on|off|clear',
        ].join('\n'),
        handler: async (cmdCtx) => {
            const { scope, peerId } = getScopePeer(cmdCtx);
            const senderId = cmdCtx.message.senderId;
            const args = (cmdCtx.command?.raw ?? '').trim();
            const store = manager.personalRelationships;
            if (scope !== 'c2c')
                return '关系资料只支持私聊，请在与机器人的私聊中使用 /bot-profile。';
            if (!args) {
                const profile = store.get(scope, peerId, senderId);
                const lines = ['### 我的关系资料', ''];
                if (profile.relationship)
                    lines.push(`**互动状态：** ${escapeMarkdown(profile.relationship.value)}（更新于 ${new Date(profile.relationship.updatedAt).toLocaleString()}）`);
                lines.push(`**关系提案：** ${profile.proposalConsent ? '已开启' : '关闭'}（待审核 ${profile.proposals.length} 条，可撤销 ${profile.acceptedProposals.length} 条）`);
                lines.push(`**表达风格学习：** ${profile.styleLearning ? '已开启' : '关闭'}`);
                if (profile.stylePreferences.length)
                    lines.push(`**表达风格：** ${profile.stylePreferences.map(item => escapeMarkdown(stylePreferenceLabel(item))).join('、')}`);
                if (profile.facts.length) {
                    lines.push('', ...profile.facts.map(fact => `- **${escapeMarkdown(fact.label)}：** ${escapeMarkdown(fact.value)}（更新于 ${new Date(fact.updatedAt).toLocaleString()}）`));
                }
                else if (!profile.relationship && profile.stylePreferences.length === 0) {
                    lines.push('还没有保存资料。可以用 `/bot-profile set 名称=内容` 添加。');
                }
                lines.push('', '个人关系资料和表达风格只会用于本私聊。关系提案由你审核后才会写入。');
                lines.push('使用 `/bot-profile clear` 清除当前范围内的资料。');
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
                return cleared.changed ? '已清除当前会话范围内的关系资料、待审核提案和表达风格设置。' : '当前没有可清除的关系资料。';
            }
            if (action === 'status') {
                if (rest === 'reset')
                    return store.clearRelationship(scope, peerId, senderId) ? '已重置互动状态。' : '当前没有设置互动状态。';
                if (!rest)
                    return '用法：/bot-profile status 状态，或 /bot-profile status reset';
                store.setRelationship(scope, peerId, senderId, rest);
                return `互动状态已设置为「${rest}」。`;
            }
            if (action === 'proposals') {
                if (scope !== 'c2c')
                    return '关系提案只支持私聊，请在与机器人的私聊中管理。';
                const [operation, ...operationParts] = rest.split(/\s+/);
                const argument = operationParts.join(' ').trim();
                if (operation === 'on' || operation === 'off') {
                    store.setProposalConsent(scope, peerId, senderId, operation === 'on');
                    return operation === 'on' ? '已开启关系提案。机器人可以在私聊中提出待审核资料，不会自动写入。'
                        : '已关闭关系提案，并清除了待审核的关系资料和互动状态提案。表达风格学习设置不受影响。';
                }
                if (operation === 'list') {
                    const profile = store.get(scope, peerId, senderId);
                    const lines = ['### 关系提案', ''];
                    if (profile.proposals.length === 0)
                        lines.push('没有待审核的提案。');
                    for (const proposal of profile.proposals) {
                        const content = proposal.kind === 'fact' ? `${proposal.label}：${proposal.value}`
                            : proposal.kind === 'relationship' ? `互动状态：${proposal.value}` : `表达风格：${proposal.value}`;
                        const evidenceLabel = proposal.evidenceConfirmedByUser ? '你确认的依据' : '提案依据（供你核对）';
                        lines.push(`- **${escapeMarkdown(content)}**`, proposal.valueRevisedByUser ? '  内容由你手动修订。' : '', `  ${evidenceLabel}：${escapeMarkdown(proposal.evidence)}`, `  ID：\`${proposal.id}\``, `  使用 \/bot-profile proposals accept ${proposal.id} 接受，或 reject ${proposal.id} 拒绝。`);
                    }
                    if (profile.acceptedProposals.length) {
                        lines.push('', '可撤销的已接受提案');
                        for (const receipt of profile.acceptedProposals) {
                            const cleared = receipt.styleCleared ? '（风格偏好已清除）' : '';
                            lines.push(`- ${escapeMarkdown(receipt.kind)} ${escapeMarkdown(receipt.label ?? receipt.value)}${cleared}，撤销 ID：\`${receipt.id}\``);
                        }
                    }
                    await sendMarkdownChunked(cmdCtx, lines.join('\n'), config.textChunkLimit);
                    return { kind: 'noop' };
                }
                if (operation === 'accept') {
                    if (!argument)
                        return '用法：/bot-profile proposals accept ID';
                    const receipt = store.acceptProposal(scope, peerId, senderId, argument);
                    return receipt ? `已接受提案并保存。撤销 ID：${receipt.id}` : '没有找到这条待审核提案。';
                }
                if (operation === 'reject') {
                    if (!argument)
                        return '用法：/bot-profile proposals reject ID';
                    return store.rejectProposal(scope, peerId, senderId, argument) ? '已拒绝并删除该提案。' : '没有找到这条待审核提案。';
                }
                if (operation === 'revoke') {
                    if (!argument)
                        return '用法：/bot-profile proposals revoke ID';
                    return store.revokeProposal(scope, peerId, senderId, argument) ? '已撤销该提案产生的变更。若内容之后被手动修改，手动修改会保留。' : '没有找到可撤销的提案记录。';
                }
                if (operation === 'revise') {
                    const match = /^([^=\s]+)=([^=]*)$/.exec(argument);
                    if (!match?.[1] || match[2] === undefined)
                        return '用法：/bot-profile proposals revise ID=内容';
                    const proposal = store.reviseProposal(scope, peerId, senderId, match[1], match[2]);
                    return proposal ? '已修改提案内容，并标记为用户手动修订，请再次审核。' : '没有找到这条待审核提案。';
                }
                if (operation === 'evidence') {
                    const match = /^([^=\s]+)=([\s\S]*)$/.exec(argument);
                    if (!match?.[1] || !match[2]?.trim())
                        return '用法：/bot-profile proposals evidence ID=依据';
                    const proposal = store.setProposalEvidence(scope, peerId, senderId, match[1], match[2]);
                    return proposal ? '已记录你确认的提案依据，请再次审核。'
                        : '没有找到这条待审核提案。';
                }
                return '用法：/bot-profile proposals on|off|list|accept ID|reject ID|revise ID=内容|evidence ID=依据|revoke ID';
            }
            if (action === 'style') {
                if (scope !== 'c2c')
                    return '表达风格学习只支持私聊，请在与机器人的私聊中管理。';
                if (rest === 'on' || rest === 'off') {
                    store.setStyleLearning(scope, peerId, senderId, rest === 'on');
                    return rest === 'on' ? `已开启表达风格学习。风格候选仅包括 ${STYLE_PREFERENCE_OPTIONS.map(stylePreferenceLabel).join('、')}，并需你在关系提案中接受后生效。`
                        : '已关闭表达风格学习，并清除了待审核的风格提案。';
                }
                if (rest === 'clear') {
                    const cleared = store.clearStylePreferences(scope, peerId, senderId);
                    return cleared ? `已清除 ${cleared} 项表达风格偏好。` : '当前没有保存表达风格偏好。';
                }
                if (rest === 'list') {
                    const profile = store.get(scope, peerId, senderId);
                    const preferences = profile.stylePreferences.map(item => stylePreferenceLabel(item)).join('、') || '尚未保存';
                    const pending = profile.proposals.filter(item => item.kind === 'style').length;
                    return `表达风格：${preferences}。待审核风格提案 ${pending} 条。`;
                }
                return '用法：/bot-profile style on|off|list|clear';
            }
            return '用法：/bot-profile、/bot-profile set 名称=内容、/bot-profile delete 名称、/bot-profile clear、/bot-profile status 状态、/bot-profile proposals ...、/bot-profile style ...';
        },
    };
}
//# sourceMappingURL=profile.js.map