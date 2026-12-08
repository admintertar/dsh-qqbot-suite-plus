import { describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { QQBot, runMiddlewareChain, type Middleware, type MiddlewareContext } from '@tencent-connect/qqbot-nodejs';
import { ConfigSchema } from '../config.ts';
import { setupMiddlewares } from './middleware-setup.ts';
import type { SessionManager } from '../session/index.ts';
import { FactExtractor } from '../features/group-memory/facts/extractor.ts';

const location = vi.hoisted(() => ({ dir: '' }));
vi.mock('../shared/dirs.ts', async original => ({ ...await original<object>(), get PLUGIN_HOME() { return location.dir; } }));
const { inspectGroupMemoryCounts } = await import('../features/group-memory/runtime.ts');

function gateway(enabled?: boolean, groupMode: 'open' | 'allowlist' | 'disabled' = 'allowlist') {
  const config = ConfigSchema({ appId: 'bot', appSecret: 'fixture', requireMention: true,
    access: { groupMode, groupAllow: ['team','other'] },
    ...(enabled === undefined ? {} : { groupMemory: { enabled } }) });
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() };
  const bot = new QQBot({ appId: 'bot', appSecret: 'fixture', logger });
  const chain: Middleware[] = [];
  vi.spyOn(bot,'use').mockImplementation((...steps) => { chain.push(...steps); return bot; });
  const dispose = setupMiddlewares(bot,config,{} as SessionManager,logger, {
    extractor: { extract: async batch => new FactExtractor().extractFacts(batch) },
    route: () => ({ provider: 'fixture', model: 'memory-fixture' }),
  });
  async function receive(content: string, sender: string, at = false, group = 'team', id = crypto.randomUUID() as string) {
    const replyTarget = { scope: 'group' as const, targetId: group };
    const timestamp = new Date().toISOString();
    const ctx = { bot, replyTarget, state: {}, log: logger, receivedAt: Date.now(), signal: new AbortController().signal,
      message: { kind: 'group', groupOpenid: group, senderId: sender, content, messageId: id, timestamp, replyTarget,
        raw: { id, content, timestamp, author: { member_openid: sender }, group_openid: group, group_name: group === 'team' ? '测试群' : '其他群' },
        rawEventType: at ? 'GROUP_AT_MESSAGE_CREATE' : 'GROUP_MESSAGE_CREATE' },
      stop() { this.stopped = true; }, stopped: false } as unknown as MiddlewareContext;
    await runMiddlewareChain(chain,ctx);
    expect(logger.error.mock.calls).toEqual([]);
    return ctx.state.groupMemoryContext;
  }
  return {receive,dispose,logger};
}

describe('group memory through QQ middleware', () => {
  it('follows group access mode before observing messages for memory', async () => {
    location.dir = mkdtempSync(join(tmpdir(),'qq-memory-access-'));
    const cases = [
      { mode: 'open' as const, group: 'unlisted', admitted: true },
      { mode: 'allowlist' as const, group: 'unlisted', admitted: false },
      { mode: 'allowlist' as const, group: 'team', admitted: true },
      { mode: 'disabled' as const, group: 'team', admitted: false },
    ];
    try {
      for (const [index, item] of cases.entries()) {
        const host = gateway(true, item.mode);
        try {
          await host.receive(`消息 ${index}`, 'member', false, item.group, `access-${index}`);
          const observed = host.logger.debug.mock.calls.some(([message]) =>
            typeof message === 'string' && message.includes('[group-memory] inbound buffered'));
          expect(observed, `${item.mode} access for ${item.group}`).toBe(item.admitted);
        } finally {
          host.dispose();
        }
      }
    } finally {
      rmSync(location.dir,{recursive:true,force:true});
    }
  });

  it('recalls event time, location and the member responsible for a promise', async () => {
    location.dir = mkdtempSync(join(tmpdir(),'qq-memory-event-'));
    const host = gateway(true);
    try {
      await host.receive('这周聚餐改到周五晚上七点，地点在西街小馆','organizer');
      await host.receive('我负责订聚餐的位置','booking-member');
      await host.dispose.flushMemory();
      const context = await host.receive('这周聚餐几点，谁负责订位？','question-member',true);
      expect(context).toContain('周五晚上七点，地点在西街小馆');
      expect(context).toContain('[来源成员 booking-member]：我负责订聚餐的位置');
      expect(readdirSync(location.dir, { recursive: true, encoding: 'utf8' }).some(path => /测试群--[a-f0-9]{12}$/.test(path))).toBe(true);
      await host.receive('我喜欢奶茶','one');
      await host.receive('我喜欢咖啡','two');
      await host.dispose.flushMemory();
      await host.receive('你记得我的偏好吗？','one',true);
      const diagnostic = inspectGroupMemoryCounts('bot','team',['one']);
      expect(diagnostic?.memberFacts.map(fact => fact.memberId)).toEqual(['one']);
      expect(diagnostic?.memberFacts[0].recordId).toEqual(expect.any(String));
    } finally { host.dispose(); rmSync(location.dir,{recursive:true,force:true}); }
  });

  it('opts in after reload, isolates members, persists portraits, forgets one fact and stops after disabling', async () => {
    location.dir = mkdtempSync(join(tmpdir(),'qq-memory-gateway-'));
    let host = gateway();
    const portraits = () => readdirSync(location.dir,{recursive:true,encoding:'utf8'}).filter(file => file.endsWith('.md')).map(file => readFileSync(join(location.dir,file),'utf8'));
    try {
      await host.receive('我喜欢可乐','one');
      expect(existsSync(join(location.dir,'group-memory.sqlite'))).toBe(false);
      host.dispose(); host = gateway(true);
      await host.receive('我叫阿七，我平时喝无糖咖啡','one',false,'team','original');
      await host.receive('我喜欢奶茶','two');
      await host.receive('我喜欢果汁','one',false,'blocked');
      expect(host.logger.debug).toHaveBeenCalledWith(expect.stringMatching(/\[group-memory\] inbound buffered group=.*member=.*message=/));
      expect(await host.receive('你记得我什么？','one',true)).toBeUndefined();
      await host.dispose.flushMemory();
      expect(await host.receive('你记得我什么？','one',true)).toContain('无糖咖啡');
      expect(host.logger.info).toHaveBeenCalledWith(expect.stringMatching(/\[group-memory\] batch complete .* facts=3/));
      expect(host.logger.debug).toHaveBeenCalledWith(expect.stringMatching(/\[group-memory\] recall hit .*selected=2/));
      expect(await host.receive('你记得我什么？','two',true)).toContain('奶茶');
      expect(await host.receive('你记得我什么？','one',true,'other')).toBeUndefined();
      expect(portraits()).toHaveLength(2);
      expect(portraits().join('')).not.toMatch(/可乐|果汁/);
      host.dispose(); host = gateway(true);
      await host.receive('忘掉我的昵称','one',true);
      await host.receive('我叫阿七，我平时喝无糖咖啡','one',false,'team','original');
      await host.dispose.flushMemory();
      const recalled = await host.receive('你记得我什么？','one',true);
      expect(recalled).toContain('无糖咖啡'); expect(recalled).not.toContain('阿七');
      expect(portraits().join('')).not.toContain('阿七');
      expect(await host.receive('忘掉我的画像','one',true)).toContain('插件已执行当前成员 one 的遗忘请求');
      expect(portraits()).toHaveLength(1);
      host.dispose(); host = gateway(false);
      expect(await host.receive('你记得我什么？','two',true)).toBeUndefined();
      await host.receive('我喜欢果汁','two',true);
      host.dispose(); host = gateway(true);
      expect(await host.receive('你记得我什么？','two',true)).not.toContain('果汁');
    } finally { host.dispose(); rmSync(location.dir,{recursive:true,force:true}); }
  });
});

