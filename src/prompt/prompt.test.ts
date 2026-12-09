import { describe, expect, it } from 'vitest';
import { RULES_TEXT } from './rules.ts';
import { relTime, clockOf, turnMetaText } from './turn-meta.ts';
import { assembleUserBlocks } from './user-blocks.ts';

describe('prompt rules', () => {
  it('declares the QQ chat channel only — no style or behavioral instructions', () => {
    expect(RULES_TEXT).toContain('QQ');
    // 通道层只声明场景事实：语气、工具使用、防幻觉等一律交给宿主与模型自身
    expect(RULES_TEXT).not.toContain('工具');
    expect(RULES_TEXT).not.toContain('编造');
    expect(RULES_TEXT).not.toContain('回复');
  });
});

describe('turn meta', () => {
  it('relative time buckets', () => {
    expect(relTime(undefined, undefined)).toBe('');
    expect(relTime(1000, 1000 + 30_000)).toBe('刚刚');
    expect(relTime(1000, 1000 + 5 * 60_000)).toBe('5 分钟前');
    expect(relTime(1000, 1000 + 3 * 3600_000)).toBe('3 小时前');
    expect(relTime(1000, 1000 + 2 * 86400_000)).toBe('2 天前');
  });
  it('clock', () => {
    const t = new Date(2026, 0, 1, 9, 5).getTime();
    expect(clockOf(t)).toBe('09:05');
  });
  it('builds meta text for group with mention + rel', () => {
    const at = new Date(2026, 0, 1, 9, 5).getTime();
    const txt = turnMetaText({ scope: 'group', mentioned: true, senderName: '张三', at, now: at + 120_000, unread: 3 });
    expect(txt).toContain('QQ 群聊');
    expect(txt).toContain('@ 了你');
    expect(txt).toContain('发送者：张三');
    expect(txt).toContain('09:05（2 分钟前）');
    expect(txt).toContain('待处理消息：3 条');
  });
  it('c2c has no mention/unread lines', () => {
    const txt = turnMetaText({ scope: 'c2c', senderName: '李四' });
    expect(txt).toContain('QQ 私聊');
    expect(txt).not.toContain('@ 了你');
    expect(txt).not.toContain('待处理消息');
  });
});

describe('user blocks', () => {
  it('emits the user body only and omits empty bodies', () => {
    expect(assembleUserBlocks({ body: 'hi' })).toEqual(['hi']);
    expect(assembleUserBlocks({ body: '' })).toEqual([]);
  });
});
