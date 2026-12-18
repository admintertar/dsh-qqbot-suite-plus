/**
 * 网关组装 — 创建 bot、编排中间件、注册事件、出站、生命周期
 *
 * 将 QQ 消息平台作为 dsh 前端协议驱动：入站消息 → handleInbound → dsh agent，
 * dsh session/event → createOutboundHandler → QQ 出站。
 */
import type { Context } from '@deepseek-ai/cordis';
import { QQBot } from '@tencent-connect/qqbot-nodejs';
import type { GatewayDisconnect, InteractionEvent, MiddlewareContext } from '@tencent-connect/qqbot-nodejs';
import { createConnectionStatus } from './connection-status.ts';
import { SessionManager, type DshAgentRegistry } from '../session/index.ts';
import { handleInbound, createOutboundHandler, createTurnTracker } from '../transport/index.ts';
import { QqInputRegistry, inputOriginTtlMs } from '../transport/qq-input-origin.ts';
import { parseStreamFrame } from '../transport/events.ts';
import { ReplyLimiter } from '../transport/reply-limiter.ts';
import { cacheMsgId, cacheEventId } from '../transport/msgid-cache.ts';
import { resolveReplyTarget, sendResolvedMarkdown } from '../transport/reply-target.ts';
import type { ToolsRegistryLike } from '../transport/tool-presenter.ts';
import type { PrivateGreetingSender, QQBotSender } from '../transport/outbound-buffer.ts';
import { QuestionChannel } from '../features/question-channel.ts';
import { ApprovalChannel, type ApprovalChannelContext } from '../features/approval-channel.ts';
import { decodeButtonData } from '../features/button-utils.ts';
import { buildUserAgent } from '../shared/index.ts';
import type { ImQQBotConfig } from '../config.ts';
import type { ChatScope, Logger } from '../types.ts';
import { AccountAccessService } from '../runtime/account-service.ts';
import { createAccountRpcHandler } from '../runtime/account-routes.ts';
import { createConfigRpcHandler, type ConfigRpcOptions } from '../runtime/config-routes.ts';
import { openMemoryFolder } from '../runtime/memory-folder.ts';
import { accountPortraitDirectory } from '../features/group-memory/portrait-path.ts';
import { PLUGIN_HOME } from '../shared/dirs.ts';
import { mkdirSync } from 'node:fs';
import { createModelMemoryExtractor } from '../features/group-memory/model-extractor.ts';
import { createMemorySchedule, memoryScheduleIdentity, type MemoryScheduleHandle } from '../features/group-memory/schedule.ts';
import { createMemoryWorkerHost } from '../features/group-memory/worker-host.ts';
import { getProfileDir } from '../shared/index.ts';
import { createModelOptionsProvider } from '../runtime/model-options.ts';
import { registerPluginRpc, type RpcHandlerHandoff } from '../rpc-carrier.ts';
import { ACCOUNT_RPC_ENDPOINT, CONFIG_RPC_ENDPOINT } from '../shared/rpc-protocol.ts';
import { describeCommands } from '../commands/index.ts';
import { setupMiddlewares } from './middleware-setup.ts';
import { isSyntheticGroupIngressActive } from '../session/synthetic-test.ts';
import { startMediaCleanup } from '../media/media-cleaner.ts';
import { ensureVisionInputModal, registerDescribeImageTool } from '../media/vision-tool.ts';
import { registerSendFileTool, type MediaSenderLike } from '../media/send-file-tool.ts';
import { registerDrawingTool } from '../media/drawing-tool.ts';
import { registerVoiceTools } from '../media/voice-tools.ts';
import { MediaTaskQueue } from '../media/media-task-queue.ts';
import { ProactiveGreeting } from '../features/proactive-greeting.ts';
import { DeliverablesDeliverer } from '../transport/deliverables.ts';
import { GROUP_SAFE_PRESET } from '../shared/group-preset.ts';
import { captureSyntheticGroupReply, captureSyntheticMedia, captureSyntheticReply, isSyntheticGroupActive, watchSyntheticGroupIngress } from './test-ingress.ts';
import { registerRelationshipProposalTool } from '../features/personal-relationships/proposal-tool.ts';

interface MemeToolGateRegistry {
  guard?(policy: (execution: { name: string; agent?: object }) => string | undefined): unknown;
}

function installMemeToolGate(ctx: Context, manager: SessionManager, enabled: boolean): void {
  const tools = ctx.get('tools') as MemeToolGateRegistry | undefined;
  tools?.guard?.(({ name, agent }) => {
    if (name !== 'send_meme' || !agent || enabled) return undefined;
    return manager.findByAgent(agent as never) ? 'QQ Bot Suite 已关闭表情包发送。' : undefined;
  });
}

/**
 * interaction 统一分发器：按 button_data 的顶层 `t` 判别字段，路由到对应
 * channel（question / approval）。QQ 只有一个 interaction 入口，集中路由
 * 避免多通道各自 try 导致误判。
 */
function dispatchInteraction(event: InteractionEvent, manager: SessionManager): boolean {
  const raw = event.data?.resolved?.button_data;
  if (!raw) return false;
  const button = decodeButtonData(raw);
  if (!button) return false;
  if (button.t === 'question') return manager.questionChannel?.handleInteraction(event) ?? false;
  if (button.t === 'approval') return manager.approvalChannel?.handleInteraction(event) ?? false;
  return false;
}

export async function bootstrapGateway(
  ctx: Context,
  agents: DshAgentRegistry,
  config: ImQQBotConfig,
  logger: Logger,
  connectionStatus = createConnectionStatus(),
  configHandlerHandoff?: RpcHandlerHandoff,
): Promise<void> {
  const manager = new SessionManager(ctx, agents, config, logger);
  ctx.provide('qqbot-session-manager', manager);
  installMemeToolGate(ctx, manager, config.meme.enabled);

  manager.accountAccess = new AccountAccessService(config, logger);
  // 配置端点：配置读写 + 配置页候选数据（命令清单、模型/预设）
  const configOptions: ConfigRpcOptions = {
    currentConfig: () => config as unknown as Record<string, unknown>,
    boundAppId: () => config.appId || null,
    commands: () => describeCommands({ manager, config, logger }),
    modelOptions: createModelOptionsProvider(ctx, logger),
    openMemoryFolder,
  };
  const configHandler = createConfigRpcHandler(logger, configOptions);
  if (configHandlerHandoff === undefined) registerPluginRpc(ctx, CONFIG_RPC_ENDPOINT, configHandler);
  else configHandlerHandoff.replace(configHandler);
  // 访问控制端点：配对码与名单
  registerPluginRpc(ctx, ACCOUNT_RPC_ENDPOINT, createAccountRpcHandler(manager.accountAccess));
  // ── 回合归属：入站登记 + 回合跟踪，出站/提问/审批/发文件共享同一投递目标解析 ──
  const qqInputs = new QqInputRegistry({ ttlMs: inputOriginTtlMs(config.processingTimeoutMs) });
  const turnTracker = createTurnTracker(manager, config, logger, qqInputs);

  // ── 初始化 QQ Bot SDK ──
  const userAgent = buildUserAgent();
  const bot = new QQBot({
    appId: config.appId,
    appSecret: config.appSecret,
    transport: 'websocket',
    baseUrl: process.env.QQBOT_BASE_URL?.replace(/\/+$/, '') || 'https://api.bot.qq.com',
    tokenBaseUrl: process.env.QQBOT_TOKEN_BASE_URL?.replace(/\/+$/, '') || 'https://api.bot.qq.com',
    userAgent,
    logger,
  } as ConstructorParameters<typeof QQBot>[0]);
  connectionStatus.attach(bot);
  logger.info(`QQBot SDK initialized (UA: ${userAgent})`);

  // ── 中间件链 ──
  let memorySchedule: MemoryScheduleHandle | undefined;
  let scheduleReady: Promise<void> | undefined;
  const disposeMiddlewares = setupMiddlewares(bot, config, manager, logger, {
    extractor: createModelMemoryExtractor(ctx, logger),
    route: groupId => {
      const live = manager.getSessionRecord('group', groupId)?.agent.model?.current();
      const route = live ?? manager.getEffectiveModel('group', groupId);
      if (!route) throw new Error('当前群聊模型未配置');
      return { provider: route.provider, model: route.model };
    },
    requestRun: async () => {
      await scheduleReady;
      if (!memorySchedule) throw new Error('DSH 群记忆整理任务尚未就绪');
      await memorySchedule.requestRun();
    },
  });
  ctx.inject(['schedule'], scoped => {
    const abort = new AbortController();
    let worker: Awaited<ReturnType<typeof createMemoryWorkerHost>> | undefined;
    scheduleReady = (async () => {
      const profile = (scoped.get('profileContext') as { dir?: string } | undefined)?.dir ?? getProfileDir();
      if (!profile) throw new Error('无法确定群记忆任务所属的 DSH profile');
      const identity = memoryScheduleIdentity(config.appId, profile);
      worker = await createMemoryWorkerHost(scoped, agents, config, identity.workerSessionId,
        () => disposeMiddlewares.flushMemory(), () => {
          const route = manager.getEffectiveModel('group', '');
          if (!route) throw new Error('群聊模型未配置');
          return route;
        });
      memorySchedule = await createMemorySchedule(scoped, config, logger, {
        ...identity, resolveWorker: () => worker!.resolve(), profileDir: profile, signal: abort.signal,
      });
      logger.info(`[group-memory] DSH Schedule ${config.groupMemory.enabled ? 'active' : 'paused'} task=${memorySchedule.taskId ?? 'none'}`);
    })();
    void scheduleReady.catch(error => logger.error(`[group-memory] DSH Schedule initialization failed: ${String(error)}`));
    scoped.effect(() => async () => {
      abort.abort(new Error('群记忆调度配置已重载'));
      await scheduleReady?.catch(() => undefined);
      await memorySchedule?.dispose();
      memorySchedule = undefined;
      await worker?.dispose();
    }, 'qqbot-memory-schedule');
  });
  if (config.groupMemory?.enabled === true) {
    try {
      const presets = ctx.get('agentPresets') as {
        list?(): Promise<Array<{ id: string }>>;
        register?(definition: unknown): Promise<() => Promise<void>>;
      } | undefined;
      const registered = await presets?.list?.();
      logger.info(`[group-memory-test] startup app=${config.appId} presetService=${presets ? 'available' : 'missing'} registered=${registered?.map(preset => preset.id).join(',') ?? 'unavailable'}`);
    } catch (error) {
      logger.warn(`[group-memory-test] startup preset check failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // ── 入站：经过中间件链后的消息交给 dsh agent ──
  bot.on('message', async (mCtx: MiddlewareContext) => {
    const msg = mCtx.message;
    if (msg.kind === 'group' && msg.groupOpenid && isSyntheticGroupIngressActive(msg.groupOpenid)) {
      logger.warn(`[group-memory-test] ignored real QQ ingress while synthetic run is active group=${msg.groupOpenid}`);
      return;
    }
    if (msg.kind === 'c2c' || msg.kind === 'dm') greeting.record(msg.senderId, msg.senderName);
    // 记录最近 msgId，供无上下文的出站发送（文件发送显式 target、主动推送等）获取被动回复目标
    cacheMsgId(mCtx.replyTarget.scope, mCtx.replyTarget.targetId, mCtx.replyTarget.msgId);
    if (config.debug) {
      logger.debug(`← message (post-middleware): ${JSON.stringify(msg, null, 2).slice(0, 500)}`);
    }
    await handleInbound(mCtx, manager, config, logger, qqInputs);
  });

  // ── 出站：dsh session/event → QQ 消息 ──
  // 获取 tools 服务（工具结果结构化展示），可选
  let toolsRegistry: ToolsRegistryLike | undefined;
  try {
    toolsRegistry = ctx.get('tools') as ToolsRegistryLike | undefined;
  } catch {
    toolsRegistry = undefined;
  }

  // 发送适配器：将 QQBot 实例适配为 QQBotSender（openStream 参数形态不同）。
  // sendMarkdown 统一做被动回复限额管控：同一 msgId 超限/过期时降级主动推送。
  const replyLimiter = new ReplyLimiter({ limit: 4 });
  const sender: QQBotSender = {
    sendMarkdown: (target, content, opts) => captureSyntheticReply(target, content)
      ? Promise.resolve({ message: { id: target.msgId } })
      : sendResolvedMarkdown(bot, resolveReplyTarget(target, replyLimiter, true), content, opts),
    openStream: (target) => target.msgId?.startsWith('qqsuite-test-') ? {
      update: async (content) => { captureSyntheticReply(target, content); },
      complete: async () => undefined,
    } : bot.openStream({
      target: {
        scope: target.scope,
        targetId: target.targetId,
        msgId: target.msgId as string,
      },
    }),
  };
  const testBlockedStream = (target: import('../types.ts').ReplyTarget) => ({
    update: async (content: string) => { captureSyntheticGroupReply(target.targetId, content); },
    complete: async () => undefined,
  });
  const testSafeOutbound = new Proxy(sender, {
    get(target, property, receiver) {
      if (property === 'sendMarkdown') return (replyTarget: import('../types.ts').ReplyTarget, content: string) => {
        if (replyTarget.scope === 'group' && isSyntheticGroupActive(replyTarget.targetId)) {
          if (replyTarget.msgId) captureSyntheticReply(replyTarget, content);
          else captureSyntheticGroupReply(replyTarget.targetId, content);
          return Promise.resolve({ message: { id: 'captured' } });
        }
        return target.sendMarkdown(replyTarget, content);
      };
      if (property === 'openStream') return (replyTarget: import('../types.ts').ReplyTarget) =>
        replyTarget.scope === 'group' && isSyntheticGroupActive(replyTarget.targetId)
          ? testBlockedStream(replyTarget)
          : target.openStream(replyTarget);
      return Reflect.get(target, property, receiver);
    },
  });
  const greetingSender: PrivateGreetingSender = {
    sendMarkdown: (target, content) => bot.sendMarkdown(resolveReplyTarget(target, replyLimiter, false), content),
  };
  const greeting = new ProactiveGreeting(config.greeting, greetingSender, logger);
  greeting.start();

  // ── 附件发送适配器（qqbot_send_file 工具与交付物投递共用） ──
  // 包装 bot：让文件发送也走 msgId 兜底 + 被动回复限额管控。
  // 注意：SDK 文件发送暂不支持 event_id，故 allowEvent=false，跳过 event 候选。
  const mediaSender: MediaSenderLike = {
    sendImage: (target, source) => captureSyntheticMedia(target, '图片') ? Promise.resolve({ upload: { file_uuid: 'captured' } }) : bot.sendImage(resolveReplyTarget(target, replyLimiter, false), source),
    sendVideo: (target, source) => captureSyntheticMedia(target, '视频') ? Promise.resolve({ upload: { file_uuid: 'captured' } }) : bot.sendVideo(resolveReplyTarget(target, replyLimiter, false), source),
    sendVoice: (target, source) => captureSyntheticMedia(target, '语音') ? Promise.resolve({ upload: { file_uuid: 'captured' } }) : bot.sendVoice(resolveReplyTarget(target, replyLimiter, false), source),
    sendFile: (target, source, opts) => captureSyntheticMedia(target, '文件') ? Promise.resolve({ upload: { file_uuid: 'captured' } }) : bot.sendFile(resolveReplyTarget(target, replyLimiter, false), source, opts),
  };

  const mediaTasks = new MediaTaskQueue(logger, { concurrency: 2, maxQueued: 50 });
  const mediaTargetForAgent = (agent: unknown) => {
    const agentId = (agent as { id?: unknown } | undefined)?.id;
    if (typeof agentId !== 'string') return undefined;
    return turnTracker.targetFor(agentId) ?? manager.findByAgent(agent as import('../session/types.ts').DshAgent)?.replyTarget;
  };
  const notifyMediaTaskFailure = async (target: import('../types.ts').ReplyTarget, text: string) => {
    if (captureSyntheticReply(target, text)) return;
    if (target.scope === 'group' && captureSyntheticGroupReply(target.targetId, text)) return;
    await bot.sendMarkdown(resolveReplyTarget(target, replyLimiter, false), text);
  };

  // 交付物投递：present 声明的文件在轮末发送到当前会话（outbound 路由触发）
  const deliverablesDeliverer = new DeliverablesDeliverer(sender, mediaSender, config, logger);

  const outbound = createOutboundHandler(
    manager, testSafeOutbound, config, logger, toolsRegistry, deliverablesDeliverer, turnTracker,
  );
  // session/event 按会话作用域派发。根作用域监听不带 global 收不到
  // 桌面恢复出来的 agent，主动回合的 user/message 会直接丢。
  // 全局监听下非 QQ 会话在 TurnTracker.begin 即被过滤，不进入回合状态表。
  (ctx as unknown as { on(event: string, handler: (...args: unknown[]) => void, options?: { global?: boolean }): void })
    .on('session/event', outbound.routeSessionEvent as (...args: unknown[]) => void, { global: true });

  // ── 出站流式：agent/assistant-stream → 流式帧路由 ──
  // 实时流式走瞬态 agent/assistant-stream（chunk 不进 session log）。
  // 该事件按 agent 作用域派发，根作用域监听器不带 global 会被过滤（同
  // approval/request），帧到达后自行按 agent.id 路由，非 QQ 会话在 router 内忽略。
  (ctx as unknown as { on(event: string, handler: (...args: unknown[]) => void, options?: { global?: boolean }): void })
    .on('agent/assistant-stream', (payload: unknown) => {
      const parsed = parseStreamFrame(payload);
      if (parsed !== undefined) outbound.routeStreamFrame(parsed.agentId, parsed.delta);
    }, { global: true });

  // ── 问答通道（ask_user_question → QQ 文本 + 按钮，waterfall answerer）──
  const questionChannel = new QuestionChannel(manager, sender, config, logger, turnTracker);
  manager.questionChannel = questionChannel;
  questionChannel.install(ctx as unknown as Parameters<typeof questionChannel.install>[0]);

  // ── 审批通道（approval/request → QQ 两按钮审批） ──
  const approvalChannel = new ApprovalChannel(manager, sender, config, logger, turnTracker);
  manager.approvalChannel = approvalChannel;
  approvalChannel.install(ctx as unknown as ApprovalChannelContext);

  // ── 按钮点击回调（interaction）：统一分发到问答/审批通道 ──
  bot.on('interaction', async (_iCtx: unknown, event: InteractionEvent) => {
    // scope/targetId 推导对齐消息事件（inbound.ts）：按 scene 判定类型，群用 group_openid，私聊用 user_openid
    const scope: ChatScope = event.scene === 'group' ? 'group' : 'c2c';
    const targetId = scope === 'group' ? (event.group_openid ?? event.user_openid) : event.user_openid;
    // 记录互动事件 id，作为后续被动回复候选（event_id）
    cacheEventId(scope, targetId, event.id);

    const matched = dispatchInteraction(event, manager);
    await bot.acknowledgeInteraction(event.id, matched ? 0 : 3).catch(() => {});
  });

  bot.on('error', (err: unknown) => {
    logger.error(`bot error: ${err instanceof Error ? err.message : String(err)}`);
  });

  // 掉线可观测：willReconnect=false 表示不会再重连（随后 bot.start() 的 Promise 会失败）。
  // disconnected 事件为 SDK 1.0.5+ 新增：旧版 handlers 表缺该键，bot.on 会抛
  // TypeError（profiles 增量安装可能残留旧版 SDK）——降级为跳过监听而非崩溃
  try {
    bot.on('disconnected', (event: GatewayDisconnect) => {
      const detail = `code=${event.code}${event.reason ? ` reason=${event.reason}` : ''}`;
      if (event.willReconnect) {
        logger.warn(`Bot disconnected (${detail}), reconnecting...`);
      } else {
        logger.error(`Bot disconnected permanently (${detail}), giving up`);
      }
    });
  } catch (err) {
    logger.warn(`qqbot-nodejs SDK 不支持 disconnected 事件（请升级 @tencent-connect/qqbot-nodejs 至 1.0.5+）: ${err instanceof Error ? err.message : String(err)}`);
  }

  let directoryRetry: NodeJS.Timeout | undefined;
  ctx.effect(() => () => clearTimeout(directoryRetry), 'qqbot-suite.memory-directory');
  bot.on('ready', data => {
    const user = (data as { user?: { username?: unknown } } | null)?.user;
    const name = typeof user?.username === 'string' ? user.username.trim() : undefined;
    clearTimeout(directoryRetry);
    const updateDirectory = () => {
      try {
        mkdirSync(accountPortraitDirectory(PLUGIN_HOME, config.appId, name), { recursive: true, mode: 0o700 });
      } catch (error) {
        logger.warn(`[group-memory] account directory update failed: ${error instanceof Error ? error.message : String(error)}`);
        directoryRetry = setTimeout(updateDirectory, 60_000);
        directoryRetry.unref();
      }
    };
    updateDirectory();
    console.log(`[im-qqbot] Bot ready! appId=${config.appId}`);
  });

  // ── 富媒体过期清理 ──
  if (config.media.enabled) {
    startMediaCleanup(ctx, config.media.ttlHours, logger);
  }

  // ── 视觉工具注册（qqbot_describe_image，复用 dsh llm + attachments） ──
  ensureVisionInputModal(config.vision, logger);
  registerDescribeImageTool(ctx, config.vision, logger);

  // ── 附件发送工具注册（qqbot_send_file，发送器见上方 mediaSender） ──
  registerSendFileTool(ctx, mediaSender, manager, config, logger, turnTracker);
  registerDrawingTool(ctx, config.drawing, logger, mediaTasks, mediaSender, mediaTargetForAgent);
  registerVoiceTools(ctx, config.voice, config.sendFile, config.cwd, logger, mediaTasks, mediaSender, mediaTargetForAgent, notifyMediaTaskFailure);
  registerRelationshipProposalTool(ctx, manager, logger);

  // The restriction lives in the preset itself so desktop-initiated resumes inherit it too.
  try {
    const presets = ctx.get('agentPresets') as { register?(definition: unknown): Promise<() => Promise<void>> } | undefined;
    if (presets?.register) {
      const unregister = await presets.register({
        id: GROUP_SAFE_PRESET, name: 'QQ Bot Suite 群聊安全预设',
        description: '仅开放当前群可用的 QQ Bot Suite 工具',
        plugins: [
          { name: '@deepseek-ai/dsh-tool-registry-native', useHostBase: true },
          { name: new URL('../session/group-policy.js', import.meta.url).href },
        ],
      });
      ctx.effect(() => unregister, 'qqbot-suite.group-preset');
    }
  } catch (error) { logger.warn(`无法注册群聊安全预设：${String(error)}`); }

  // Start the local test inbox after the group-safe preset and tools are registered.
  const disposeTestIngress = watchSyntheticGroupIngress({ bot, manager, config, logger, inputs: qqInputs,
    drainMediaTasks: () => mediaTasks.whenIdle(),
  });

  // ── 生命周期 ──
  (ctx as unknown as { effect(fn: () => (() => Promise<void>) | void, name?: string): void })
    .effect(() => {
      logger.info(`Starting bot (appId=${config.appId})`);
      bot.start().catch((err: unknown) => {
        connectionStatus.recordStartFailure(err);
        logger.error(`Bot start failed: ${err instanceof Error ? err.message : String(err)}`);
      });

      return async () => {
        logger.info('Shutting down');
        questionChannel.uninstall();
        disposeTestIngress();
        disposeMiddlewares();
        greeting.dispose();
        mediaTasks.stop();
        await mediaTasks.whenIdle();
        await manager.disposeAll();
        bot.stop();
      };
    }, 'im-qqbot.lifecycle');
}
