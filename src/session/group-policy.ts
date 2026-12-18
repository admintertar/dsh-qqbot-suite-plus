import type { Context } from '@deepseek-ai/cordis';
import { isGrantedMedia } from '../media/group-media.ts';
import { isMemePathAllowed } from '../media/send-media.ts';
import { isSuiteTool } from '../media/suite-tools.ts';
import { GROUP_TOOL_DENIED } from '../shared/group-preset.ts';
import { isSyntheticTestAgent } from './synthetic-test.ts';
import { containsDisallowedProposalContent } from '../features/personal-relationships/store.ts';

export const name = 'qqbot-suite-group-policy';
export const inject = ['tools', 'qqbot-session-manager'];

interface Execution { name: string; agent?: object; arguments: unknown }
interface ScopedTools {
  get(name: string, agent?: object): object | undefined;
  restrict(filter: { allow: string[] }): unknown;
  guard(policy: (exec: Execution) => string | undefined): unknown;
}

interface SessionManagerLike {
  findBySessionId(sessionId: string): { scope: string; peerId: string; senderId: string } | undefined;
  findByAgent(agent: object): { scope: string } | undefined;
  memeEnabled(): boolean;
  personalRelationships: {
    get(scope: 'c2c', peerId: string, senderId: string): { proposalConsent: boolean; styleLearning: boolean };
  };
}

/** Mounted in the DSH preset's scope, including sessions resumed from the desktop. */
export function apply(ctx: Context): void {
  const tools = ctx.get('tools') as ScopedTools;
  const manager = ctx.get('qqbot-session-manager') as SessionManagerLike | undefined;
  const names = ['qqbot_send_file', 'qqbot_draw_image', 'qqbot_describe_image', 'send_meme', 'qq_voice_say', 'qq_voice_stt', 'qq_voice_status'];
  const allow = names.filter(name => name === 'send_meme' ? tools.get(name) !== undefined : isSuiteTool(tools.get(name)));
  tools.restrict({ allow });
  tools.guard(({ name, agent, arguments: input }) => {
    if (name === 'qqbot_suite_policy_check') return GROUP_TOOL_DENIED;
    if (name === 'qqbot_propose_relationship_update') {
      const sessionId = (agent as { id?: unknown } | undefined)?.id;
      const record = typeof sessionId === 'string' ? manager?.findBySessionId(sessionId) : undefined;
      if (record?.scope !== 'c2c') return GROUP_TOOL_DENIED;
      if (!manager) return GROUP_TOOL_DENIED;
      try {
        const args = (input ?? {}) as Record<string, unknown>;
        if (args.kind !== 'fact' && args.kind !== 'relationship' && args.kind !== 'style') return '关系提案类型无效。';
        if (typeof args.value !== 'string' || typeof args.evidence !== 'string' || args.evidence.trim() === '') {
          return '关系提案必须包含文本内容与私聊依据。';
        }
        if (args.evidence.length > 300 || containsDisallowedProposalContent(`${String(args.label ?? '')} ${args.value} ${args.evidence}`)) {
          return '关系提案包含无法保存的内容。';
        }
        if (args.kind === 'fact' && typeof args.label !== 'string') return '资料提案必须包含资料名称。';
        if (args.kind === 'style' && !['concise', 'detailed', 'casual', 'formal', 'emojis', 'no_emojis', 'bullets', 'no_bullets'].includes(args.value)) {
          return '表达风格提案的选项无效。';
        }
        const profile = manager.personalRelationships.get('c2c', record.peerId, record.senderId);
        if (args.kind === 'style') return profile.styleLearning ? undefined : '用户尚未开启表达风格学习。';
        return profile.proposalConsent ? undefined : '用户尚未开启关系提案。';
      } catch {
        return GROUP_TOOL_DENIED;
      }
    }
    if (agent && isSyntheticTestAgent(agent)) return '群记忆测试期间暂停工具调用，只进行文字问答。';
    const dshMemeTool = name === 'send_meme';
    if (dshMemeTool && (!agent || manager?.findByAgent(agent)?.scope !== 'group')) return GROUP_TOOL_DENIED;
    if (dshMemeTool && manager?.memeEnabled() !== true) return 'QQ Bot Suite 已关闭表情包发送。';
    if (!allow.includes(name) || !agent || (dshMemeTool
      ? tools.get(name, agent) === undefined
      : !isSuiteTool(tools.get(name, agent)))) return GROUP_TOOL_DENIED;
    const args = (input ?? {}) as Record<string, unknown>;
    if (name === 'qqbot_send_file' && args.target !== undefined) return '群聊工具只允许向当前群发送。';
    const memePath = typeof args.file_path === 'string' && isMemePathAllowed(args.file_path);
    if (name === 'qqbot_send_file' && memePath && manager?.memeEnabled() !== true) {
      return 'QQ Bot Suite 已关闭表情包发送。';
    }
    if (name === 'send_meme' && args.action === 'send'
      && (typeof args.path !== 'string' || !isMemePathAllowed(args.path))) {
      return 'send_meme 只能发送 dsh-meme 图库中的图片。';
    }
    const pathKey = pathArguments[name];
    if (pathKey && !isGrantedMedia(agent, args[pathKey])
      && !(name === 'qqbot_send_file' && memePath)) {
      return '只能使用本会话收到/生成的媒体或 dsh-meme 图库图片。';
    }
    return undefined;
  });
}

const pathArguments: Record<string, string | undefined> = { qqbot_send_file: 'file_path', qqbot_describe_image: 'image', qq_voice_stt: 'audio' };
