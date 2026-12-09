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
  it('creates and renders self-owned facts and state in the current identity scope', async () => {
    const { call, sent, store } = fixture();
    expect(await call('set 饮品偏好=柠檬水')).toContain('已保存');
    expect(await call('status 友善')).toContain('已设置');
    await call('');
    expect(sent.join('\n')).toContain('互动状态：** 友善');
    expect(sent.join('\n')).toContain('饮品偏好：** 柠檬水');
    expect(store.get('group', 'group-a', 'member').facts).toEqual([]);
  });

  it('deletes one item, clears a full profile and validates command arguments', async () => {
    const { call, store } = fixture();
    await call('set 称呼=小青');
    expect(await call('delete 称呼')).toContain('已删除');
    await call('set 喜好=桌游');
    await call('status 亲近');
    expect(await call('clear')).toContain('已清除');
    expect(store.get('c2c', 'member', 'member')).toEqual({ facts: [] });
    expect(await call('set 失败')).toContain('用法');
    expect(await call('delete')).toContain('用法');
  });
});
