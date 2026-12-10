import { describe, it, expect } from 'vitest';
import { ConfigSchema } from './config.ts';
import { MESSAGE_HANDLING_MODES } from './shared/message-handling-mode.ts';

describe('ConfigSchema 默认值（内层外层默认必须对齐：#94-1 不变量）', () => {
  it('人设库和私聊、群聊选择默认为空，也保留显式配置', () => {
    expect(ConfigSchema({})).toMatchObject({ personas: [], directPersonaId: '', groupPersonaId: '' });
    expect(ConfigSchema({
      personas: [{ id: 'persona-a', name: '小鲸', content: '温柔地聊天' }],
      directPersonaId: 'persona-a',
      groupPersonaId: '',
    })).toMatchObject({
      personas: [{ id: 'persona-a', name: '小鲸', content: '温柔地聊天' }],
      directPersonaId: 'persona-a',
      groupPersonaId: '',
    });
  });

  it('defaults memory extraction to the group model for omitted and existing configs', () => {
    for (const input of [{}, { groupMemory: { enabled: true } }]) {
      expect(ConfigSchema(input).groupMemory).toMatchObject({ extractionProvider: '', extractionModel: '' });
    }
    expect(ConfigSchema({ groupMemory: { extractionProvider: 'provider', extractionModel: 'model' } }).groupMemory)
      .toMatchObject({ extractionProvider: 'provider', extractionModel: 'model' });
  });

  it('completely omitted access defaults all inbound scopes to an empty allowlist', () => {
    const cfg = ConfigSchema({});
    expect(cfg.access).toEqual({
      c2cMode: 'allowlist', c2cAllow: [],
      groupMode: 'allowlist', groupAllow: [],
      commandMode: 'allowlist',
    });
  });

  it('an empty access object defaults to empty allowlists', () => {
    const cfg = ConfigSchema({ access: {} });
    expect(cfg.access).toMatchObject({
      c2cMode: 'allowlist', c2cAllow: [],
      groupMode: 'allowlist', groupAllow: [],
      commandMode: 'allowlist',
    });
  });

  it('a null access value defaults to empty allowlists', () => {
    const cfg = ConfigSchema({ access: null });
    expect(cfg.access).toMatchObject({
      c2cMode: 'allowlist', c2cAllow: [],
      groupMode: 'allowlist', groupAllow: [],
      commandMode: 'allowlist',
    });
  });

  it('显式配置不受默认影响', () => {
    const cfg = ConfigSchema({ access: { c2cMode: 'allowlist' } });
    expect(cfg.access.c2cMode).toBe('allowlist');
  });

  it('preserves explicitly configured open access modes', () => {
    expect(ConfigSchema({ access: {
      c2cMode: 'open', c2cAllow: [],
      groupMode: 'open', groupAllow: [],
      commandMode: 'open',
    } }).access).toMatchObject({
      c2cMode: 'open', groupMode: 'open', commandMode: 'open',
    });
  });


  it.each(['allowlist', 'disabled'] as const)('preserves an explicit command mode: %s', commandMode => {
    expect(ConfigSchema({ access: { commandMode } }).access.commandMode).toBe(commandMode);
  });

  it('闲置会话默认 30 分钟回收', () => {
    const cfg = ConfigSchema({});
    expect(cfg.sessionIdleTimeout).toBe(30 * 60 * 1000);
  });

  it.each([
    [{}, 'c2c'],
    [{ proactiveDelivery: {} }, 'c2c'],
    [{ proactiveDelivery: null }, 'c2c'],
    [{ proactiveDelivery: { externalTurns: 'off' } }, 'off'],
    [{ proactiveDelivery: { externalTurns: 'all' } }, 'all'],
  ])('proactiveDelivery.externalTurns：%j → %s', (input, expected) => {
    expect(ConfigSchema(input).proactiveDelivery.externalTurns).toBe(expected);
  });

  it('messageHandlingMode 默认 queue，可显式切到 interrupt', () => {
    expect(ConfigSchema({}).messageHandlingMode).toBe('queue');
    expect(ConfigSchema({ messageHandlingMode: 'interrupt' }).messageHandlingMode).toBe('interrupt');
  });

  it('messageHandlingMode 枚举与共享常量一致（schema/服务端/客户端三处共用一份）', () => {
    for (const mode of MESSAGE_HANDLING_MODES) {
      expect(ConfigSchema({ messageHandlingMode: mode }).messageHandlingMode).toBe(mode);
    }
  });
});
