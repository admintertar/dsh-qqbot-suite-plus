import type { QQBot } from '@tencent-connect/qqbot-nodejs';
import { GatewayCloseCode } from '@tencent-connect/qqbot-nodejs/protocol';
import type { BotConnectionInfo, BotConnectionState } from '../shared/bind-protocol.ts';

const INVALID_CREDENTIALS_CODE = 100016;
const INVALID_CREDENTIALS_REASON = 'AppID 或 AppSecret 不正确';

type GatewayStatusSource = Pick<QQBot, 'on'> & {
  connectionState?: QQBot['connectionState'];
  ping?: QQBot['ping'];
  lastHeartbeatAt?: QQBot['lastHeartbeatAt'];
};

export interface ConnectionStatus {
  /** Returns undefined when the loaded SDK overlay lacks the 1.0.6 state getter. */
  get(): BotConnectionInfo | undefined;
  isAttached(): boolean;
  attach(bot: QQBot): void;
  recordStartFailure(error: unknown): void;
}

function wireState(state: QQBot['connectionState']): BotConnectionState {
  return state === 'idle' ? 'connecting' : state;
}

function safeSubscribe(bot: GatewayStatusSource, event: 'connection' | 'error' | 'disconnected', handler: (...args: unknown[]) => void): boolean {
  try {
    if (typeof bot.on !== 'function') return false;
    bot.on(event, handler as never);
    return true;
  } catch {
    return false;
  }
}

function isInvalidCredentials(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  const code = /"code"\s*:\s*(-?\d+)/.exec(text)?.[1];
  return code === String(INVALID_CREDENTIALS_CODE) || text.toLowerCase().includes('invalid appid or secret');
}

function describeDisconnect(code: number, willReconnect: boolean): { reason: string; action?: 'rebind' } {
  switch (code) {
    case GatewayCloseCode.DISALLOWED_INTENTS:
      return { reason: '机器人已被封禁，请到 QQ 开放平台确认账号状态' };
    case GatewayCloseCode.INSUFFICIENT_INTENTS:
      return { reason: '机器人尚未上线，目前只能在沙箱环境使用，请到 QQ 开放平台发布上线' };
    case GatewayCloseCode.AUTH_FAILED:
      return willReconnect
        ? { reason: 'QQ 登录令牌失效，正在自动刷新并重新连接' }
        : { reason: INVALID_CREDENTIALS_REASON, action: 'rebind' };
    case GatewayCloseCode.RATE_LIMITED:
      return { reason: '连接过于频繁，平台稍后会自动重试' };
    case GatewayCloseCode.SESSION_TIMEOUT:
      return { reason: '连接超时，正在重新连接' };
    case GatewayCloseCode.INVALID_SESSION:
    case GatewayCloseCode.SEQ_OUT_OF_RANGE:
      return { reason: '会话已过期，正在重新建立连接' };
    default:
      break;
  }
  if (code >= GatewayCloseCode.SERVER_ERROR_START && code <= GatewayCloseCode.SERVER_ERROR_END) {
    return { reason: `QQ 平台服务暂时异常（错误码 ${code}）` };
  }
  return { reason: code === GatewayCloseCode.NORMAL ? '连接已正常关闭' : `连接已断开（错误码 ${code}）` };
}

export function createConnectionStatus(): ConnectionStatus {
  let bot: GatewayStatusSource | undefined;
  let state: BotConnectionState = 'connecting';
  let since = Date.now();
  let lastIssue: BotConnectionInfo['lastIssue'];
  let lastIssueWasDisconnect = false;
  let action: BotConnectionInfo['action'];
  let heartbeatAtWhenDisconnected: number | undefined;

  const enter = (next: BotConnectionState): void => {
    if (next === state) return;
    if (state === 'connected' && next !== 'connected') {
      heartbeatAtWhenDisconnected = bot?.lastHeartbeatAt;
    }
    state = next;
    since = Date.now();
    if (next === 'connected') action = undefined;
  };

  return {
    isAttached() {
      return bot !== undefined;
    },

    get() {
      if (bot === undefined || typeof bot.connectionState !== 'string') return undefined;
      enter(wireState(bot.connectionState));

      const ping = bot.ping;
      const lastHeartbeatAt = bot.lastHeartbeatAt;
      // SDK retains the last ping through RESUME. Do not expose it as current
      // until a new heartbeat ACK has arrived on this transport generation.
      const heartbeatIsCurrent = lastHeartbeatAt !== undefined
        && lastHeartbeatAt !== heartbeatAtWhenDisconnected
        && ping !== undefined
        && ping >= 0;

      return {
        state,
        since,
        ...(state === 'connected' && heartbeatIsCurrent ? { ping, lastHeartbeatAt } : {}),
        ...(lastIssue === undefined ? {} : { lastIssue }),
        ...(action === undefined ? {} : { action }),
      };
    },

    attach(instance) {
      bot = instance as GatewayStatusSource;
      if (typeof bot.connectionState !== 'string') return;
      state = wireState(bot.connectionState);
      since = Date.now();

      safeSubscribe(bot, 'connection', rawState => {
        if (rawState === 'idle' || rawState === 'connecting' || rawState === 'resuming'
          || rawState === 'connected' || rawState === 'disconnected') enter(wireState(rawState));
      });

      safeSubscribe(bot, 'error', error => {
        const invalidCredentials = isInvalidCredentials(error);
        const message = invalidCredentials ? INVALID_CREDENTIALS_REASON : '连接过程中发生错误，SDK 正在重试';
        lastIssue = { reason: message, at: Date.now() };
        lastIssueWasDisconnect = false;
        if (invalidCredentials) action = 'rebind';
      });

      safeSubscribe(bot, 'disconnected', rawEvent => {
        if (typeof rawEvent !== 'object' || rawEvent === null) return;
        const event = rawEvent as { code?: unknown; willReconnect?: unknown };
        if (typeof event.code !== 'number' || !Number.isFinite(event.code)) return;
        const issue = describeDisconnect(event.code, event.willReconnect === true);
        lastIssue = { reason: issue.reason, at: Date.now() };
        lastIssueWasDisconnect = true;
        action = issue.action;
      });
    },

    recordStartFailure(error) {
      if (bot !== undefined && typeof bot.connectionState === 'string') enter(wireState(bot.connectionState));
      if (lastIssueWasDisconnect) return;
      const invalidCredentials = isInvalidCredentials(error);
      lastIssue = {
        reason: invalidCredentials
          ? INVALID_CREDENTIALS_REASON
          : '启动失败，请检查机器人凭据、网络和 QQ 开放平台状态。',
        at: Date.now(),
      };
      if (invalidCredentials) action = 'rebind';
    },
  };
}
