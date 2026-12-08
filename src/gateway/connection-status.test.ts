import { afterEach, describe, expect, it, vi } from 'vitest';
import { GatewayCloseCode } from '@tencent-connect/qqbot-nodejs/protocol';
import type { QQBot, GatewayDisconnect } from '@tencent-connect/qqbot-nodejs';
import { createConnectionStatus } from './connection-status.ts';

function gateway() {
  const handlers = new Map<string, (...args: unknown[]) => void>();
  const bot = {
    connectionState: 'connecting',
    ping: -1,
    lastHeartbeatAt: undefined as number | undefined,
    on(event: string, handler: (...args: unknown[]) => void) {
      handlers.set(event, handler);
      return this;
    },
  };
  return {
    bot: bot as unknown as QQBot,
    setState(state: typeof bot.connectionState) { bot.connectionState = state; },
    heartbeat(at: number, ping: number) { bot.lastHeartbeatAt = at; bot.ping = ping; },
    emit(event: string, ...args: unknown[]) { handlers.get(event)?.(...args); },
  };
}

afterEach(() => vi.useRealTimers());

describe('gateway connection status', () => {
  it('reads SDK state and only exposes an acknowledged heartbeat', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);
    const status = createConnectionStatus();
    const testGateway = gateway();
    status.attach(testGateway.bot);
    expect(status.get()).toMatchObject({ state: 'connecting' });

    testGateway.setState('connected');
    testGateway.heartbeat(1100, 17);
    expect(status.get()).toMatchObject({ state: 'connected', ping: 17, lastHeartbeatAt: 1100 });

    testGateway.setState('resuming');
    expect(status.get()).toMatchObject({ state: 'resuming' });
    testGateway.setState('connected');
    expect(status.get()).toMatchObject({ state: 'connected' });
    expect(status.get()).not.toHaveProperty('ping');
    expect(status.get()).not.toHaveProperty('lastHeartbeatAt');
    testGateway.heartbeat(1200, 24);
    expect(status.get()).toMatchObject({ state: 'connected', ping: 24, lastHeartbeatAt: 1200 });
  });

  it('reports disconnect reason without exposing an inferred retry count', () => {
    vi.useFakeTimers();
    const status = createConnectionStatus();
    const testGateway = gateway();
    status.attach(testGateway.bot);
    testGateway.emit('disconnected', { code: GatewayCloseCode.RATE_LIMITED, reason: '', willReconnect: true } satisfies GatewayDisconnect);

    expect(status.get()).toMatchObject({
      state: 'connecting', lastIssue: { reason: '连接过于频繁，平台稍后会自动重试', at: expect.any(Number) },
    });
    expect(status.get()).not.toHaveProperty('attempts');
  });

  it('marks platform-rejected credentials as requiring rebind', () => {
    const status = createConnectionStatus();
    const testGateway = gateway();
    status.attach(testGateway.bot);
    testGateway.emit('error', new Error('Failed to get access_token: {"code":100016,"message":"invalid","secret":"raw-response"}'));
    const result = status.get();
    expect(result).toMatchObject({
      lastIssue: { reason: 'AppID 或 AppSecret 不正确' }, action: 'rebind',
    });
    expect(JSON.stringify(result)).not.toContain('raw-response');
  });

  it('does not recommend changing credentials while the SDK refreshes an AUTH_FAILED token', () => {
    const status = createConnectionStatus();
    const testGateway = gateway();
    status.attach(testGateway.bot);
    testGateway.emit('disconnected', {
      code: GatewayCloseCode.AUTH_FAILED, reason: 'ignored raw reason', willReconnect: true,
    } satisfies GatewayDisconnect);

    expect(status.get()).toMatchObject({
      lastIssue: { reason: 'QQ 登录令牌失效，正在自动刷新并重新连接' },
    });
    expect(status.get()).not.toHaveProperty('action');
    expect(JSON.stringify(status.get())).not.toContain('ignored raw reason');
  });

  it('recommends rebinding only after an AUTH_FAILED disconnect is terminal', () => {
    const status = createConnectionStatus();
    const testGateway = gateway();
    status.attach(testGateway.bot);
    testGateway.emit('disconnected', {
      code: GatewayCloseCode.AUTH_FAILED, reason: 'ignored raw reason', willReconnect: false,
    } satisfies GatewayDisconnect);

    expect(status.get()).toMatchObject({
      lastIssue: { reason: 'AppID 或 AppSecret 不正确' }, action: 'rebind',
    });
  });

  it('records a sanitized start failure reason', () => {
    const status = createConnectionStatus();
    const testGateway = gateway();
    status.attach(testGateway.bot);
    testGateway.setState('disconnected');
    status.recordStartFailure(new Error(`failed ${'x'.repeat(300)}`));
    const result = status.get();
    expect(result).toMatchObject({
      state: 'disconnected',
      lastIssue: { reason: '启动失败，请检查机器人凭据、网络和 QQ 开放平台状态。' },
    });
    expect(result?.lastIssue?.reason).not.toContain('x'.repeat(32));
  });

  it('keeps a start failure as history after the SDK reconnects', () => {
    vi.useFakeTimers();
    const status = createConnectionStatus();
    const testGateway = gateway();
    status.attach(testGateway.bot);
    status.recordStartFailure(new Error('temporary network failure'));
    const failure = status.get()?.lastIssue;

    testGateway.setState('connected');
    expect(status.get()).toMatchObject({ state: 'connected', lastIssue: failure });
  });

  it('does not throw when running with an older SDK overlay without state support', () => {
    const status = createConnectionStatus();
    const legacyBot = { on(event: string) {
      if (event !== 'error' && event !== 'disconnected') throw new TypeError('unknown event');
      return this;
    } };

    expect(() => status.attach(legacyBot as unknown as QQBot)).not.toThrow();
    expect(status.get()).toBeUndefined();
  });

  it('keeps the gateway running when a status event is unsupported by an SDK overlay', () => {
    const status = createConnectionStatus();
    const partialBot = {
      connectionState: 'connected',
      ping: -1,
      lastHeartbeatAt: undefined,
      on(event: string) {
        if (event === 'connection') throw new TypeError('unsupported event');
        return this;
      },
    };

    expect(() => status.attach(partialBot as unknown as QQBot)).not.toThrow();
    expect(status.get()).toMatchObject({ state: 'connected' });
  });
});
