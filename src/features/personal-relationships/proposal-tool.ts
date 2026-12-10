import type { Context } from '@deepseek-ai/cordis';
import type { ContentBlock } from '@deepseek-ai/dsh-llm';
import type { SessionManager } from '../../session/index.ts';
import { containsDisallowedProposalContent, STYLE_PREFERENCE_LABELS, STYLE_PREFERENCE_OPTIONS, type ProposalKind } from './store.ts';
import { hasPrivateUserEvidence } from './evidence.ts';
import { suiteTool } from '../../media/suite-tools.ts';
import type { Logger } from '../../types.ts';

interface ToolRegistryLike {
  register(definition: unknown): unknown;
}

export interface ProposalArguments {
  kind?: unknown;
  label?: unknown;
  value?: unknown;
  evidence?: unknown;
}

const DESCRIPTION = 'Propose one durable personal relationship fact, interaction status, or observable private-chat expression preference for the user to review. Only propose details the user clearly stated and include a short exact quote that appears verbatim in an actual user message in this private conversation. The user must explicitly accept it in QQ before it affects future private replies. Never propose sensitive data or infer a relationship/status from ambiguous jokes. Expression styles are limited to the listed options.';

/** Register the user-reviewed personal relationship proposal tool. */
export function registerRelationshipProposalTool(ctx: Context, manager: SessionManager, logger: Logger): void {
  const tools = ctx.get('tools') as ToolRegistryLike | undefined;
  if (!tools?.register) {
    logger.warn('im-qqbot: tools 服务不可用，qqbot_propose_relationship_update 工具未注册');
    return;
  }

  const definition = {
    name: 'qqbot_propose_relationship_update',
    description: DESCRIPTION,
    parameters: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['fact', 'relationship', 'style'], description: 'fact 为用户明确表达的持久资料，relationship 为明确要求的互动状态，style 为表达形式偏好。' },
        label: { type: 'string', description: 'fact 必填，例如称呼、饮品偏好或兴趣。其他类型省略。' },
        value: {
          type: 'string',
          description: `候选内容。kind=style 时仅可使用 ${STYLE_PREFERENCE_OPTIONS.map(option => `${option}=${STYLE_PREFERENCE_LABELS[option]}`).join('，')}。`,
        },
        evidence: { type: 'string', description: '逐字引用当前私聊中用户实际发送的相关短句。证据必须能在当前私聊的用户消息中原文找到，不要引用机器人回复、工具输出或其他资料。' },
      },
      required: ['kind', 'value', 'evidence'],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: 'object',
        properties: { proposalId: { type: 'string' }, kind: { type: 'string' }, value: { type: 'string' }, status: { type: 'string' } },
        required: ['proposalId', 'kind', 'value', 'status'],
        additionalProperties: false,
      },
      render: (_args: unknown, result: unknown): ContentBlock[] => {
        const proposal = result as { proposalId: string; kind: string; value: string };
        return [{ type: 'text', text: `关系提案已提交审核（${proposal.kind}：${proposal.value}）。用户可通过 /bot-profile proposals list 查看并决定是否接受。` }];
      },
    },
    async execute(rawArgs: unknown, exec: { signal: AbortSignal; agent?: unknown }): Promise<Record<string, unknown>> {
      const args = (rawArgs ?? {}) as ProposalArguments;
      if (args.kind !== 'fact' && args.kind !== 'relationship' && args.kind !== 'style') {
        throw new Error('关系提案类型无效。');
      }
      if (typeof args.value !== 'string') throw new Error('关系提案内容必须是文本。');
      if (args.label !== undefined && typeof args.label !== 'string') throw new Error('关系提案名称必须是文本。');
      if (typeof args.evidence !== 'string') throw new Error('关系提案必须说明来自私聊的明确依据。');
      if (args.evidence.trim() === '' || args.evidence.length > 300) throw new Error('关系提案依据不能为空或超过 300 个字符。');
      if (containsDisallowedProposalContent(`${args.label ?? ''} ${args.value} ${args.evidence}`)) {
        throw new Error('关系提案包含敏感信息、健康推测或第三方传闻，不能保存。');
      }
      if (args.kind === 'style' && !STYLE_PREFERENCE_OPTIONS.includes(args.value as (typeof STYLE_PREFERENCE_OPTIONS)[number])) {
        throw new Error(`表达风格只能是 ${STYLE_PREFERENCE_OPTIONS.map(option => `${option}=${STYLE_PREFERENCE_LABELS[option]}`).join('、')}。`);
      }
      if (exec.signal.aborted) throw new Error('关系提案已取消。');
      const agentId = (exec.agent as { id?: unknown } | undefined)?.id;
      if (typeof agentId !== 'string' || agentId.length === 0) throw new Error('无法确认当前私聊会话。');
      const record = manager.findBySessionId(agentId);
      if (!record) throw new Error('无法确认当前私聊会话。');
      if (record.scope !== 'c2c') throw new Error('关系提案只支持当前机器人私聊。');
      if (!hasPrivateUserEvidence(record, args.evidence)) throw new Error('提案依据必须来自当前私聊中用户实际发送的内容。');
      const profile = manager.personalRelationships.get('c2c', record.peerId, record.senderId);
      if (args.kind === 'style' && !profile.styleLearning) throw new Error('用户尚未开启表达风格学习。');
      if (args.kind !== 'style' && !profile.proposalConsent) throw new Error('用户尚未开启关系提案。');
      const proposal = manager.personalRelationships.propose(
        record.scope,
        record.peerId,
        record.senderId,
        args.kind as ProposalKind,
        args.value,
        args.evidence,
        args.label as string | undefined,
      );
      return { proposalId: proposal.id, kind: proposal.kind, value: proposal.value, status: 'pending-review' };
    },
  };

  tools.register(suiteTool(definition));
  logger.info('im-qqbot: qqbot_propose_relationship_update 工具已注册');
}
