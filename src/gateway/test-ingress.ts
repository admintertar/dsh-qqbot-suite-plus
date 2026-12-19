import { randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runMiddlewareChain, type MiddlewareContext } from '@tencent-connect/qqbot-nodejs';
import type { QQBot } from '@tencent-connect/qqbot-nodejs';
import type { ImQQBotConfig } from '../config.ts';
import type { SessionManager } from '../session/index.ts';
import type { DshAgent } from '../session/types.ts';
import { handleInbound } from '../transport/inbound.ts';
import { parseEvent } from '../transport/events.ts';
import type { QqInputRegistry } from '../transport/qq-input-origin.ts';
import type { Logger, ReplyTarget } from '../types.ts';
import { PLUGIN_HOME } from '../shared/dirs.ts';
import { inspectGroupMemoryCounts } from '../features/group-memory/runtime.ts';
import { beginSyntheticTest, endSyntheticTest, setSyntheticGroupIngressActive } from '../session/synthetic-test.ts';

const POLL_INTERVAL_MS = 500;
const MAX_MESSAGES = 50;
const TEST_MESSAGE_PREFIX = 'qqsuite-test-';
const activeCaptures = new Map<string, string[]>();
const activeSyntheticGroups = new Map<string, string[]>();

export function captureSyntheticReply(target: ReplyTarget, content: string): boolean {
  const groupCapture = target.scope === 'group' ? activeSyntheticGroups.get(target.targetId) : undefined;
  if (groupCapture) { groupCapture.push(content); return true; }
  const messageId = target.msgId;
  if (typeof messageId !== 'string' || !messageId.startsWith(TEST_MESSAGE_PREFIX)) return false;
  const capture = typeof messageId === 'string' ? activeCaptures.get(messageId) : undefined;
  capture?.push(content);
  return true;
}

export function captureSyntheticMedia(target: ReplyTarget, kind: string): boolean {
  const groupCapture = target.scope === 'group' ? activeSyntheticGroups.get(target.targetId) : undefined;
  if (groupCapture) { groupCapture.push(`[已拦截测试出站：${kind}]`); return true; }
  const messageId = target.msgId;
  if (typeof messageId !== 'string' || !messageId.startsWith(TEST_MESSAGE_PREFIX)) return false;
  const capture = typeof messageId === 'string' ? activeCaptures.get(messageId) : undefined;
  capture?.push(`[已拦截测试出站：${kind}]`);
  return true;
}

export function captureSyntheticGroupReply(groupId: string, content: string): boolean {
  const capture = activeSyntheticGroups.get(groupId);
  if (!capture) return false;
  capture.push(content);
  return true;
}

export function isSyntheticGroupActive(groupId: string): boolean {
  return activeSyntheticGroups.has(groupId);
}

interface TestMessage {
  senderId: string;
  senderName: string;
  content: string;
  mentionBot?: boolean;
  mentionMemberId?: string;
}

interface TestRequest {
  token: string;
  requestId: string;
  sessionId: string;
  groupId: string;
  expectedModel?: string;
  messages: TestMessage[];
}

interface TestResponse {
  ok: boolean;
  requestId?: string;
  error?: string;
  route?: { provider?: string; model?: string; sessionId?: string; preset?: string };
  database?: {
    facts: number;
    portraits: number;
    memberFacts: Array<{ recordId: string; memberId: string; fact: string }>;
    memberPortraits: Array<{ memberId: string; exists: boolean; content: string | null }>;
  };
  results?: Array<{
    senderId: string;
    messageId: string;
    stopped: boolean;
    groupMemoryContext?: string;
    agentReply?: string;
    replyFresh: boolean;
    assistantEventIndex?: number;
  }>;
}

function readJson(path: string): unknown {
  if (statSync(path).size > 256_000) throw new Error('测试入站文件超过大小限制');
  return JSON.parse(readFileSync(path, 'utf8')) as unknown;
}

function safeTokenEqual(left: unknown, right: unknown): boolean {
  if (typeof left !== 'string' || typeof right !== 'string') return false;
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function isRequest(value: unknown): value is TestRequest {
  if (!value || typeof value !== 'object') return false;
  const request = value as Partial<TestRequest>;
  return typeof request.token === 'string'
    && typeof request.requestId === 'string'
    && /^[a-f0-9-]{36}$/i.test(request.requestId)
    && typeof request.sessionId === 'string'
    && typeof request.groupId === 'string'
    && (request.expectedModel === undefined || typeof request.expectedModel === 'string')
    && Array.isArray(request.messages)
    && request.messages.length > 0
    && request.messages.length <= MAX_MESSAGES
    && request.messages.every(message => message
      && typeof message.senderId === 'string'
      && typeof message.senderName === 'string'
      && typeof message.content === 'string'
      && message.content.length > 0
      && message.content.length <= 4000
      && (message.mentionBot === undefined || typeof message.mentionBot === 'boolean')
      && (message.mentionMemberId === undefined || typeof message.mentionMemberId === 'string'));
}

function testBot(appId: string, captured: string[]) {
  const unexpected = async (): Promise<never> => { throw new Error('测试中拦截到未预期的 QQ 外发'); };
  return {
    appId,
    sendText: async (_target: ReplyTarget, text: string) => { captured.push(text); return { message: { id: 'captured' } }; },
    sendMarkdown: async (_target: ReplyTarget, text: string) => { captured.push(text); return { message: { id: 'captured' } }; },
    sendTyping: async () => undefined,
    sendImage: unexpected,
    sendVideo: unexpected,
    sendVoice: unexpected,
    sendFile: unexpected,
    send: unexpected,
    openStream: unexpected,
  };
}

function syntheticContext(
  bot: ReturnType<typeof testBot>,
  config: ImQQBotConfig,
  groupId: string,
  input: TestMessage,
  messageId: string,
  receivedAt: number,
): MiddlewareContext {
  const content = [input.mentionBot ? `<@${config.appId}>` : '', input.mentionMemberId ? `<@${input.mentionMemberId}>` : '', input.content]
    .filter(Boolean).join(' ');
  const replyTarget: ReplyTarget = { scope: 'group', targetId: groupId, msgId: messageId };
  const raw = {
    id: messageId,
    content,
    timestamp: new Date(receivedAt).toISOString(),
    author: { member_openid: input.senderId, nickname: input.senderName },
    group_openid: groupId,
    group_name: '测试群',
  };
  const message = {
    kind: 'group' as const,
    groupOpenid: groupId,
    author: { id: input.senderId, name: input.senderName },
    senderId: input.senderId,
    senderName: input.senderName,
    senderIsBot: false,
    content,
    messageId,
    timestamp: new Date(receivedAt).toISOString(),
    mentions: [
      ...(input.mentionBot ? [{ member_openid: config.appId, is_you: true, bot: true, is_self: true }] : []),
      ...(input.mentionMemberId ? [{ member_openid: input.mentionMemberId, is_you: false, bot: false }] : []),
    ],
    rawEventType: input.mentionBot ? 'GROUP_AT_MESSAGE_CREATE' : 'GROUP_MESSAGE_CREATE',
    raw,
    replyTarget,
  };
  let stopped = false;
  let stopReason: string | undefined;
  const abort = new AbortController();
  return {
    bot: bot as unknown as QQBot,
    message,
    replyTarget,
    state: {},
    log: console,
    receivedAt,
    signal: abort.signal,
    stop(reason?: string) { stopped = true; stopReason = reason; },
    get stopped() { return stopped; },
    get stopReason() { return stopReason; },
    abort(reason?: string) { abort.abort(reason); stopped = true; stopReason = reason; },
    get aborted() { return abort.signal.aborted; },
  } as MiddlewareContext;
}

async function injectRequest(
  request: TestRequest,
  middlewares: ReturnType<QQBot['getMiddlewares']>,
  botAppId: string,
  manager: SessionManager,
  config: ImQQBotConfig,
  logger: Logger,
  inputs: QqInputRegistry,
  drainMediaTasks: () => Promise<void>,
): Promise<TestResponse> {
  const expectedTarget = manager.deliveryAddress(request.sessionId);
  if (!expectedTarget || expectedTarget.scope !== 'group' || expectedTarget.targetId !== request.groupId) {
    throw new Error('测试入站拒绝处理：目标会话没有映射到指定 QQ 群。');
  }
  if (config.groupMemory?.enabled !== true) throw new Error('群记忆当前未启用。');
  const firstMessage = request.messages[0];
  if (!firstMessage) throw new Error('测试入站没有消息。');
  const availablePresets = await manager.listPresets();
  if (!availablePresets.some(preset => preset.id === 'qqbot-suite-group-safe')) {
    throw new Error(`群聊安全预设当前未注册。现有预设：${availablePresets.map(preset => preset.id).join(', ') || '空列表'}`);
  }
  const resumed = await manager.getExistingGroupSession(request.groupId, firstMessage.senderId, request.sessionId);
  if (resumed.sessionId !== request.sessionId || resumed.agent.status !== 'idle') {
    throw new Error('测试入站没有恢复到目标空闲会话。');
  }
  const effectiveModel = manager.getEffectiveModel('group', request.groupId);
  const currentRecord = manager.getSessionRecord('group', request.groupId);
  if (currentRecord?.sessionId !== request.sessionId || currentRecord.agent.status !== 'idle') {
    throw new Error('测试入站要求目标群的现有 Agent 已恢复且处于空闲状态。');
  }
  const expectedModel = request.expectedModel ?? 'apikey-casa/gpt-6-luna';
  if (!effectiveModel || effectiveModel.provider !== 'magpie' || effectiveModel.model !== expectedModel) {
    throw new Error(`目标群当前路由不是预期的模型配置 ${expectedModel}。`);
  }
  const captured: string[] = [];
  const fakeBot = testBot(botAppId, captured);
  const results: NonNullable<TestResponse['results']> = [];
  let groupCapture = activeSyntheticGroups.get(request.groupId);
  const ownsCapture = groupCapture === undefined;
  if (ownsCapture) {
    groupCapture = [];
    activeSyntheticGroups.set(request.groupId, groupCapture);
  }
  const sharedGroupCapture = groupCapture ?? [];
  const syntheticAgents = new Set<DshAgent>();
  const previousModel = resumed.agent.model?.current?.();
  if (resumed.agent.model?.select) resumed.agent.model.select(effectiveModel);
  try {
  for (const [index, input] of request.messages.entries()) {
    const messageId = `${TEST_MESSAGE_PREFIX}${request.requestId}-${index}`;
    const receivedAt = Date.now() + index;
    const context = syntheticContext(fakeBot, config, request.groupId, input, messageId, receivedAt);
    let resolutionError: unknown;
    const record = manager.getSessionRecord('group', request.groupId);
    const beforeEvents = record?.sessionId === request.sessionId ? record.agent.session.snapshotEvents() : [];
    const beforeEventCount = beforeEvents.length;
    if (record?.sessionId === request.sessionId && record.agent.status !== 'idle') {
      throw new Error(`测试消息 ${index + 1} 未发送：目标 Agent 尚未处理完上一条输入。`);
    }
    activeCaptures.set(messageId, captured);
    const terminal = async (ctx: MiddlewareContext): Promise<void> => {
      if (ctx.stopped) return;
      if (ctx.message.kind !== 'group' || ctx.message.groupOpenid !== request.groupId) throw new Error('测试上下文的群标识发生变化。');
      await handleInbound(
        ctx,
        manager,
        config,
        logger,
        inputs,
        async (scope, peerId, senderId, _replyTarget, displayName) => {
          if (scope !== 'group' || peerId !== request.groupId) throw new Error('测试入站拒绝处理：只允许指定 QQ 群。');
          try {
            const record = await manager.getExistingGroupSession(peerId, senderId, request.sessionId, displayName);
            if (!syntheticAgents.has(record.agent)) {
              syntheticAgents.add(record.agent);
              beginSyntheticTest(record.agent);
            }
            return record;
          }
          catch (error) { resolutionError = error; throw error; }
        },
      );
    };
    try { await runMiddlewareChain([...middlewares, terminal], context); }
    finally { activeCaptures.delete(messageId); }
    if (resolutionError) throw resolutionError;
    const processedRecord = manager.getSessionRecord('group', request.groupId);
    if (processedRecord?.sessionId === request.sessionId) {
      try { await processedRecord.agent.whenIdle(); }
      catch (error) {
        throw new Error(`测试消息 ${index + 1} 的 Agent 回合失败：${error instanceof Error ? error.message : String(error)}`);
      }
    }
    const outboundText = captured.splice(0).join('\n') || sharedGroupCapture.splice(0).join('\n');
    const currentRecord = manager.getSessionRecord('group', request.groupId);
    const agent = currentRecord?.sessionId === request.sessionId ? currentRecord.agent : undefined;
    const newEvents = agent?.session.snapshotEvents().slice(beforeEventCount) ?? [];
    for (const event of newEvents) {
      const parsed = parseEvent({ type: event.type, data: event.data as Record<string, unknown> ?? event });
      if (parsed?.type === 'turn/end' && parsed.reason.kind !== 'completed' && parsed.reason.kind !== 'complete'
        && (parsed.reason.error || parsed.reason.failure)) {
        throw new Error(`测试消息 ${index + 1} 的模型回合失败：${parsed.reason.failure?.message || parsed.reason.error?.message || parsed.reason.kind}`);
      }
    }
    const assistantReply = agent ? latestAssistantText(agent, beforeEventCount) : undefined;
    const newAssistantReply = assistantReply?.text;
    results.push({
      senderId: input.senderId,
      messageId,
      stopped: context.stopped,
      ...(typeof context.state.groupMemoryContext === 'string' ? { groupMemoryContext: context.state.groupMemoryContext } : {}),
      ...(!context.stopped && newAssistantReply ? { agentReply: newAssistantReply } : {}),
      ...(outboundText ? { capturedOutbound: outboundText.slice(0, 2000) } : {}),
      replyFresh: assistantReply !== undefined,
      ...(assistantReply ? { assistantEventIndex: assistantReply.index } : {}),
    });
  }
  } finally {
    try { await drainMediaTasks(); }
    finally {
      for (const agent of syntheticAgents) endSyntheticTest(agent);
      if (previousModel) resumed.agent.model?.select?.(previousModel);
      if (ownsCapture) activeSyntheticGroups.delete(request.groupId);
    }
  }
  const members = [...new Set(request.messages.map(message => message.senderId))];
  const database = inspectGroupMemoryCounts(config.appId, request.groupId, members);
  const status = manager.getStatus('group', request.groupId);
  return {
    ok: true,
    requestId: request.requestId,
    route: {
      ...(effectiveModel?.provider ? { provider: effectiveModel.provider } : {}),
      ...(effectiveModel?.model ? { model: effectiveModel.model } : {}),
      ...(status.sessionId ? { sessionId: status.sessionId } : {}),
      ...(status.preset ? { preset: status.preset } : {}),
    },
    results,
    ...(database ? { database } : {}),
  };
}

export function latestAssistantText(agent: DshAgent, fromIndex: number): { text: string; index: number } | undefined {
  const events = agent.session.snapshotEvents();
  for (let index = events.length - 1; index >= fromIndex; index -= 1) {
    const event = events[index];
    if (event?.type !== 'assistant/message') continue;
    const parsed = parseEvent({ type: event.type, data: event.data as Record<string, unknown> ?? event });
    const content = parsed?.type === 'assistant/message' ? parsed.content : event.message?.content;
    const text = content?.filter(block => block.type === 'text').map(block => block.text ?? '').join('\n').trim();
    if (text) return { text: text.slice(0, 2000), index };
  }
  return undefined;
}

/** One-shot file inbox. It remains dormant until a local operator writes a matching arm/request pair. */
export function watchSyntheticGroupIngress(options: {
  bot: QQBot;
  manager: SessionManager;
  config: ImQQBotConfig;
  logger: Logger;
  inputs: QqInputRegistry;
  drainMediaTasks?(): Promise<void>;
}): () => void {
  const directory = join(PLUGIN_HOME, 'test-ingress');
  const armedPath = join(directory, 'armed.json');
  const requestPath = join(directory, 'request.json');
  const resultPath = join(directory, 'result.json');
  try { rmSync(resultPath, { force: true }); } catch { /* best effort */ }
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  let busy = false;
  let armedGroup: string | undefined;

  const timer = setInterval(() => {
    if (busy) return;
    let armed: unknown;
    try { armed = readJson(armedPath); }
    catch {
      if (armedGroup) {
        setSyntheticGroupIngressActive(armedGroup, false);
        activeSyntheticGroups.delete(armedGroup);
      }
      armedGroup = undefined;
      return;
    }
    const control = armed && typeof armed === 'object' ? armed as { token?: unknown; expiresAt?: unknown } : {};
    const token = control.token;
    if (typeof token !== 'string' || token.length !== 64 || typeof control.expiresAt !== 'number'
      || control.expiresAt < Date.now() || control.expiresAt > Date.now() + 3_600_000) {
      if (armedGroup) {
        setSyntheticGroupIngressActive(armedGroup, false);
        activeSyntheticGroups.delete(armedGroup);
      }
      armedGroup = undefined;
      return;
    }
    let request: unknown;
    try { request = readJson(requestPath); }
    catch { return; }
    if (!isRequest(request) || !safeTokenEqual(request.token, token)) return;
    if (armedGroup && armedGroup !== request.groupId) {
      setSyntheticGroupIngressActive(armedGroup, false);
      activeSyntheticGroups.delete(armedGroup);
    }
    armedGroup = request.groupId;
    if (!activeSyntheticGroups.has(armedGroup)) activeSyntheticGroups.set(armedGroup, []);
    setSyntheticGroupIngressActive(armedGroup, true);

    busy = true;
    const processingPath = join(directory, `processing-${randomUUID()}.json`);
    try {
      renameSync(requestPath, processingPath);
    } catch {
      busy = false;
      return;
    }
    void injectRequest(request, options.bot.getMiddlewares(), options.bot.appId,
      options.manager, options.config, options.logger, options.inputs, options.drainMediaTasks ?? (async () => {}))
      .catch((error): TestResponse => ({ ok: false, requestId: request.requestId, error: error instanceof Error ? error.message : String(error) }))
      .then(response => {
        const temporary = `${resultPath}.${randomUUID()}.tmp`;
        writeFileSync(temporary, JSON.stringify(response, null, 2), { mode: 0o600 });
        renameSync(temporary, resultPath);
      })
      .catch(error => {
        options.logger.error(`[group-memory-test] result write failed: ${error instanceof Error ? error.message : String(error)}`);
      })
      .then(() => {
        rmSync(processingPath, { force: true });
        setSyntheticGroupIngressActive(request.groupId, false);
        busy = false;
      });
  }, POLL_INTERVAL_MS);
  timer.unref();
  return () => {
    clearInterval(timer);
    if (armedGroup && !busy) {
      setSyntheticGroupIngressActive(armedGroup, false);
      activeSyntheticGroups.delete(armedGroup);
    }
    if (!busy) armedGroup = undefined;
  };
}
