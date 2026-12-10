import { describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { SessionRecord } from '../../session/types.ts';
import { PersonalRelationshipStore } from './store.ts';
import { registerRelationshipProposalTool } from './proposal-tool.ts';

function fixture(scope: 'c2c' | 'group') {
  const definition: { current?: Record<string, unknown> } = {};
  const root = mkdtempSync(join(tmpdir(), 'qqbot-proposal-tool-'));
  const store = new PersonalRelationshipStore('app', join(root, 'profiles.json'));
  const record = {
    scope,
    peerId: scope === 'group' ? 'group-a' : 'user-a',
    senderId: 'user-a',
    agent: { session: { snapshotEvents: () => [{
      type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text: '我喜欢柠檬水，也喜欢桌游' }] },
    }] } },
  } as SessionRecord;
  const manager = {
    personalRelationships: store,
    findBySessionId: vi.fn(() => record),
  };
  const tools = { register: vi.fn((value: Record<string, unknown>) => { definition.current = value; }) };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() };
  registerRelationshipProposalTool({ get: () => tools } as never, manager as never, logger as never);
  return { definition: definition.current!, manager, store, root };
}

describe('qqbot_propose_relationship_update', () => {
  it('resolves the active private QQ session and requires user consent', async () => {
    const { definition, manager, store, root } = fixture('c2c');
    const execute = definition.execute as (args: unknown, exec: unknown) => Promise<Record<string, unknown>>;
    await expect(execute({ kind: 'fact', label: '饮品', value: '柠檬水', evidence: '我喜欢柠檬水' }, { signal: new AbortController().signal, agent: { id: 'session-a' } }))
      .rejects.toThrow('尚未开启');
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    const proposal = await execute({ kind: 'fact', label: '饮品', value: '柠檬水', evidence: '我喜欢柠檬水' }, { signal: new AbortController().signal, agent: { id: 'session-a' } });
    expect(proposal).toMatchObject({ kind: 'fact', status: 'pending-review' });
    expect(manager.findBySessionId).toHaveBeenCalledWith('session-a');
    expect(store.get('c2c', 'user-a', 'user-a').proposals).toHaveLength(1);
    rmSync(root, { recursive: true, force: true });
  });

  it('rejects group and unresolved sessions', async () => {
    const group = fixture('group');
    const executeGroup = group.definition.execute as (args: unknown, exec: unknown) => Promise<unknown>;
    group.store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    await expect(executeGroup({ kind: 'fact', label: '饮品', value: '茶', evidence: '我喜欢茶' }, { signal: new AbortController().signal, agent: { id: 'group-session' } }))
      .rejects.toThrow('只支持当前机器人私聊');
    rmSync(group.root, { recursive: true, force: true });

    const unresolved = fixture('c2c');
    unresolved.manager.findBySessionId.mockReturnValue(undefined as never);
    const execute = unresolved.definition.execute as (args: unknown, exec: unknown) => Promise<unknown>;
    await expect(execute({ kind: 'fact', label: '兴趣', value: '桌游', evidence: '我喜欢桌游' }, { signal: new AbortController().signal, agent: { id: 'stale' } }))
      .rejects.toThrow('无法确认');
    rmSync(unresolved.root, { recursive: true, force: true });
  });

  it('checks session scope and opt-in in the policy guard before execution', async () => {
    const { definition, manager, store, root } = fixture('c2c');
    const args = { kind: 'fact', label: '兴趣', value: '桌游', evidence: '我喜欢柠檬水' };
    const execute = definition.execute as (args: unknown, exec: unknown) => Promise<unknown>;
    await expect(execute(args, { signal: new AbortController().signal, agent: { id: 'session-a' } })).rejects.toThrow('尚未开启');
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    await expect(execute(args, { signal: new AbortController().signal, agent: { id: 'session-a' } })).resolves.toBeDefined();
    expect(store.get('c2c', 'user-a', 'user-a').proposals).toMatchObject([{ evidence: '我喜欢柠檬水' }]);
    expect(manager.findBySessionId).toHaveBeenCalledWith('session-a');
    rmSync(root, { recursive: true, force: true });
  });
});
