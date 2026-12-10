import { afterEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { SlashCommandHandlerContext } from '@tencent-connect/qqbot-nodejs';
import { PersonalRelationshipStore } from '../features/personal-relationships/store.ts';
import type { CommandDeps } from './types.ts';
import { profileCommand } from './profile.ts';

const roots: string[] = [];
afterEach(() => { while (roots.length) { const root = roots.pop(); if (root) rmSync(root, { recursive: true, force: true }); } });

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'qq-profile-command-'));
  roots.push(root);
  const store = new PersonalRelationshipStore('app', join(root, 'profile.json'));
  const sent: string[] = [];
  const manager = { personalRelationships: store };
  const config = { textChunkLimit: 4000 };
  const deps = { manager, config } as unknown as CommandDeps;
  const call = async (raw: string, kind: 'c2c' | 'group' = 'c2c', senderId = 'member', groupOpenid = 'group-a') => {
    const context = {
      message: { kind, senderId, groupOpenid, messageId: 'm1' },
      command: { raw },
      replyTarget: { scope: kind === 'group' ? 'group' : 'c2c', targetId: kind === 'group' ? groupOpenid : senderId },
      bot: { sendMarkdown: async (_target: unknown, content: string) => { sent.push(content); } },
    } as unknown as SlashCommandHandlerContext;
    return profileCommand(deps).handler(context);
  };
  return { store, sent, call };
}

describe('/bot-profile', () => {
  it('creates and renders self-owned facts and state in private chat', async () => {
    const { call, sent, store } = fixture();
    expect(await call('set 饮品偏好=柠檬水')).toContain('已保存');
    expect(await call('status 友善')).toContain('已设置');
    await call('');
    expect(sent.join('\n')).toContain('互动状态：** 友善');
    expect(sent.join('\n')).toContain('饮品偏好：** 柠檬水');
    expect(await call('set 饮品偏好=茶', 'group')).toContain('只支持私聊');
    expect(await call('', 'group')).toContain('只支持私聊');
    expect(store.get('group', 'group-a', 'member').facts).toEqual([]);
  });

  it('deletes one item, clears a full profile and validates command arguments', async () => {
    const { call, store } = fixture();
    await call('set 称呼=小青');
    expect(await call('delete 称呼')).toContain('已删除');
    await call('set 喜好=桌游');
    await call('status 亲近');
    expect(await call('clear')).toContain('已清除');
    expect(store.get('c2c', 'member', 'member')).toMatchObject({ facts: [], proposalConsent: false, styleLearning: false, proposals: [], stylePreferences: [] });
    expect(await call('set 失败')).toContain('用法');
    expect(await call('delete')).toContain('用法');
  });

  it('lets a private user opt in, review, edit and revoke a proposal', async () => {
    const { call, store } = fixture();
    expect(await call('proposals on')).toContain('已开启');
    const proposal = store.propose('c2c', 'member', 'member', 'fact', '柠檬水', '用户说喜欢柠檬水', '饮品偏好');
    expect(await call('proposals list')).toEqual({ kind: 'noop' });
    expect(store.get('c2c', 'member', 'member').proposals[0]?.id).toBe(proposal.id);
    expect(await call(`proposals evidence ${proposal.id}=我确认喜欢柠檬水`)).toContain('已记录');
    expect(await call('proposals list')).toEqual({ kind: 'noop' });
    expect(store.get('c2c', 'member', 'member').proposals[0]?.evidenceConfirmedByUser).toBe(true);
    expect(await call(`proposals revise ${proposal.id}=无糖茶`)).toContain('已修改');
    const accepted = await call(`proposals accept ${proposal.id}`);
    expect(accepted).toContain('撤销 ID：');
    const receiptId = String(accepted).split('撤销 ID：')[1];
    expect(store.get('c2c', 'member', 'member').facts).toMatchObject([{ value: '无糖茶' }]);
    expect(await call(`proposals revoke ${receiptId}`)).toContain('已撤销');
    expect(store.get('c2c', 'member', 'member').facts).toEqual([]);
  });

  it('keeps proposal and style controls private-only and removes all profile controls on clear', async () => {
    const { call, store } = fixture();
    expect(await call('proposals on', 'group')).toContain('只支持私聊');
    expect(await call('style on', 'group')).toContain('只支持私聊');
    await call('proposals on');
    await call('style on');
    const proposal = store.propose('c2c', 'member', 'member', 'style', 'concise', '用户多次要求简短说明');
    expect(await call(`proposals reject ${proposal.id}`)).toContain('已拒绝');
    store.propose('c2c', 'member', 'member', 'fact', '阅读', '用户表示喜欢阅读', '爱好');
    expect(await call('clear')).toContain('已清除');
    expect(store.get('c2c', 'member', 'member')).toMatchObject({
      facts: [], proposalConsent: false, styleLearning: false, proposals: [], acceptedProposals: [], stylePreferences: [],
    });
  });

  it('lets the user view and clear learned style preferences', async () => {
    const { call, store } = fixture();
    await call('style on');
    const proposal = store.propose('c2c', 'member', 'member', 'style', 'concise', '用户多次要求简短说明');
    store.acceptProposal('c2c', 'member', 'member', proposal.id);
    expect(await call('style list')).toContain('简洁');
    expect(await call('style clear')).toContain('已清除');
    expect(store.get('c2c', 'member', 'member').stylePreferences).toEqual([]);
    expect(await call('')).toEqual({ kind: 'noop' });
  });

  it('keeps learned style preferences when learning is paused', async () => {
    const { call, store } = fixture();
    await call('style on');
    const proposal = store.propose('c2c', 'member', 'member', 'style', 'concise', '用户多次要求简短说明');
    store.acceptProposal('c2c', 'member', 'member', proposal.id);
    await call('style off');
    expect(store.get('c2c', 'member', 'member').stylePreferences).toEqual(['concise']);
    expect(store.renderContext('c2c', 'member', 'member')).toContain('简洁');
    expect(await call('style clear')).toContain('已清除');
  });

  it('rejects an empty proposal evidence command', async () => {
    const { call } = fixture();
    expect(await call('proposals evidence unknown=')).toContain('用法');
  });
});
