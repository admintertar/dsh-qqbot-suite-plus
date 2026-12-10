import { describe, expect, it, vi } from 'vitest';
import { apply } from './group-policy.ts';
import { GROUP_TOOL_DENIED } from '../shared/group-preset.ts';

function fixture(scope: 'c2c' | 'group', profile = { proposalConsent: false, styleLearning: false }) {
  let policy: ((execution: { name: string; agent?: object; arguments: unknown }) => string | undefined) | undefined;
  const definitions = new Map([
    ['qqbot_propose_relationship_update', {}],
    ['qqbot_send_file', {}],
  ]);
  const tools = {
    get: (name: string) => definitions.get(name),
    restrict: vi.fn(),
    guard: vi.fn((next: typeof policy) => { policy = next; }),
  };
  const manager = {
    findBySessionId: vi.fn(() => ({ scope, peerId: 'user-a', senderId: 'user-a' })),
    personalRelationships: { get: vi.fn(() => profile) },
  };
  apply({ get: name => name === 'tools' ? tools : manager } as never);
  return { check: (agent: object | undefined, args: unknown) => policy!({ name: 'qqbot_propose_relationship_update', agent, arguments: args }), manager };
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
