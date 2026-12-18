import { describe, expect, it, vi } from 'vitest';
import { apply } from './group-policy.ts';
import { GROUP_TOOL_DENIED } from '../shared/group-preset.ts';
import { suiteTool } from '../media/suite-tools.ts';

function fixture(scope: 'c2c' | 'group', profile = { proposalConsent: false, styleLearning: false }) {
  let policy: ((execution: { name: string; agent?: object; arguments: unknown }) => string | undefined) | undefined;
  const definitions = new Map([
    ['qqbot_propose_relationship_update', {}],
    ['qqbot_send_file', suiteTool({})],
    ['send_meme', {}],
  ]);
  const tools = {
    get: (name: string, agent?: object) => name === 'send_meme' && agent && (agent as { id?: string }).id === 'private-session'
      ? undefined : definitions.get(name),
    restrict: vi.fn(),
    guard: vi.fn((next: typeof policy) => { policy = next; }),
  };
  const manager = {
    findBySessionId: vi.fn(() => ({ scope, peerId: 'user-a', senderId: 'user-a' })),
    findByAgent: vi.fn(() => ({ scope })),
    memeEnabled: vi.fn(() => true),
    personalRelationships: { get: vi.fn(() => profile) },
  };
  apply({ get: name => name === 'tools' ? tools : manager } as never);
  return { check: (agent: object | undefined, args: unknown, name = 'qqbot_propose_relationship_update') => policy!({ name, agent, arguments: args }), manager };
}

describe('group-safe relationship proposal policy', () => {
  const args = { kind: 'fact', label: '兴趣', value: '桌游', evidence: '用户说喜欢桌游' };

  it('denies a group agent before tool execution', () => {
    const { check } = fixture('group', { proposalConsent: true, styleLearning: true });
    expect(check({ id: 'group-session' }, args)).toBe(GROUP_TOOL_DENIED);
  });

  it('allows only opted-in private sessions with validated proposal arguments', () => {
    const { check, manager } = fixture('c2c', { proposalConsent: true, styleLearning: false });
    expect(check({ id: 'private-session' }, args)).toBeUndefined();
    expect(check({ id: 'private-session' }, { ...args, evidence: '' })).toContain('依据');
    expect(check({ id: 'private-session' }, { ...args, evidence: '我的手机号 13800138000' })).toContain('无法保存');
    expect(check(undefined, args)).toBe(GROUP_TOOL_DENIED);
    expect(manager.findBySessionId).toHaveBeenCalled();
  });

  it('uses the separate style-learning opt-in for style proposals', () => {
    const { check } = fixture('c2c', { proposalConsent: true, styleLearning: false });
    expect(check({ id: 'private-session' }, { kind: 'style', value: 'concise', evidence: '用户要求简短回复' })).toContain('尚未开启');
  });
});

describe('group-safe dsh-meme access', () => {
  it('exposes send_meme only to group agents and restricts sends to meme roots', () => {
    const { check, manager } = fixture('group');
    expect(manager.findByAgent).not.toHaveBeenCalled();
    expect(check({ id: 'group-session' }, { action: 'search', query: '猫' }, 'send_meme')).toBeUndefined();
    expect(check({ id: 'group-session' }, { action: 'send', path: 'C:/outside/image.webp' }, 'send_meme')).toContain('图库');
    expect(check({ id: 'private-session' }, { action: 'search' }, 'send_meme')).toBe(GROUP_TOOL_DENIED);
  });

  it('obeys the QQ Bot Suite meme toggle', () => {
    const { check, manager } = fixture('group');
    manager.memeEnabled.mockReturnValue(false);
    expect(check({ id: 'group-session' }, { action: 'search' }, 'send_meme')).toContain('已关闭');
    expect(check({ id: 'group-session' }, { file_path: 'C:/Users/PING/.dsh/meme-packs/deepseek-chan/memes/happy/ok.webp' }, 'qqbot_send_file')).toContain('已关闭');
  });
});
