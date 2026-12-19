import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ImQQBotConfig } from '../config.ts';
import type { SessionManager } from '../session/index.ts';
import type { DeliveryTargetResolver } from '../transport/turn-tracker.ts';
import type { Logger, ReplyTarget } from '../types.ts';
import { registerSendFileTool, type MediaSenderLike } from './send-file-tool.ts';

const tempDirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-qqbot-send-file-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir !== undefined) rmSync(dir, { recursive: true, force: true });
  }
});

const PEER: ReplyTarget = { scope: 'c2c', targetId: 'user-openid' };
const OTHER_USER = 'c2c:another-user-openid';
const OTHER_GROUP = 'group:some-group-openid';

interface RegisteredTool {
  execute(args: unknown, exec: { signal: AbortSignal; agent?: unknown }): Promise<Record<string, unknown>>;
}

function createBot() {
  const sends: ReplyTarget[] = [];
  const send = async (target: ReplyTarget) => {
    sends.push(target);
    return { upload: { file_uuid: 'file-uuid' } };
  };
  const bot: MediaSenderLike = {
    sendImage: send,
    sendVideo: send,
    sendVoice: send,
    sendFile: send,
  };
  return { bot, sends };
}

function setup(options: {
  target?: ReplyTarget;
  targets?: DeliveryTargetResolver;
  agent?: unknown;
} = {}) {
  const { bot, sends } = createBot();
  const ownAgent = { id: 'session-1' };
  const manager = {
    findByAgent: (agent: unknown) => agent === ownAgent && options.target !== undefined
      ? { replyTarget: options.target } : undefined,
    memeEnabled: () => true,
  } as unknown as SessionManager;
  let execute: RegisteredTool['execute'] | undefined;
  const tools = {
    register(definition: unknown) {
      execute = (definition as RegisteredTool).execute;
    },
  };
  const ctx = { get: (name: string) => name === 'tools' ? tools : undefined } as never;
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } as unknown as Logger;
  const root = tempDir();
  const filePath = join(root, 'report.txt');
  writeFileSync(filePath, 'report');
  const config = { cwd: root, sendFile: { restrictPaths: false, extraRoots: [] } } as ImQQBotConfig;

  registerSendFileTool(ctx, bot, manager, config, logger, options.targets);
  if (execute === undefined) throw new Error('qqbot_send_file was not registered');

  return {
    execute: (target?: string, agent = options.agent ?? ownAgent) =>
      execute!({ file_path: filePath, ...(target === undefined ? {} : { target }) }, { signal: new AbortController().signal, agent }),
    executeWithoutAgent: (target: string) =>
      execute!({ file_path: filePath, target }, { signal: new AbortController().signal }),
    filePath,
    logger,
    ownAgent,
    sends,
  };
}

describe('qqbot_send_file target is limited to the current QQ conversation', () => {
  it('uses the active turn target when target is omitted', async () => {
    const activeTarget = { ...PEER, msgId: 'message-1' };
    const delivery: DeliveryTargetResolver = { targetFor: () => activeTarget };
    const fixture = setup({ targets: delivery });

    await expect(fixture.execute()).resolves.toMatchObject({ target: 'c2c:user-openid' });
    expect(fixture.sends).toEqual([activeTarget]);
  });

  it('allows an explicit target that names the current peer', async () => {
    const fixture = setup({ target: { ...PEER, msgId: 'message-1' } });

    await expect(fixture.execute('c2c:user-openid')).resolves.toMatchObject({ target: 'c2c:user-openid' });
    expect(fixture.sends).toEqual([PEER]);
  });

  it.each([OTHER_USER, OTHER_GROUP])('rejects another destination %s without sending', async target => {
    const fixture = setup({ target: PEER });

    await expect(fixture.execute(target)).rejects.toThrow(/target 必须是当前会话的对端/);
    expect(fixture.sends).toEqual([]);
    expect(fixture.logger.warn).toHaveBeenCalled();
  });

  it('rejects a member DM target when the current conversation is a group', async () => {
    const fixture = setup({ target: { scope: 'group', targetId: 'group-openid' } });

    await expect(fixture.execute('c2c:user-openid')).rejects.toThrow(/target 必须是当前会话的对端/);
    expect(fixture.sends).toEqual([]);
  });

  it('rejects an explicit target when the executing session is not a QQ conversation', async () => {
    const fixture = setup();

    await expect(fixture.execute(OTHER_USER, { id: 'web-session' })).rejects.toThrow(/当前会话不是 QQ 会话/);
    expect(fixture.sends).toEqual([]);
  });

  it('rejects an explicit target when no agent is supplied', async () => {
    const fixture = setup({ target: PEER });

    await expect(fixture.executeWithoutAgent(OTHER_USER)).rejects.toThrow(/当前会话不是 QQ 会话/);
    expect(fixture.sends).toEqual([]);
  });

  it('rejects a malformed explicit target', async () => {
    const fixture = setup({ target: PEER });

    await expect(fixture.execute('channel:abc')).rejects.toThrow(/target 格式错误/);
    expect(fixture.sends).toEqual([]);
  });

  it('uses DeliveryTargetResolver for an active QQ turn absent from SessionManager', async () => {
    const delivery: DeliveryTargetResolver = { targetFor: sessionId => sessionId === 'session-1' ? PEER : undefined };
    const fixture = setup({ targets: delivery });

    await expect(fixture.execute('c2c:user-openid')).resolves.toMatchObject({ target: 'c2c:user-openid' });
    expect(fixture.sends).toEqual([PEER]);
  });
});
