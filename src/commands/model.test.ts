import { describe, expect, it, vi } from 'vitest';
import type { SlashCommandHandlerContext } from '@tencent-connect/qqbot-nodejs';
import type { CommandDeps } from './types.ts';
import { modelCommand } from './model.ts';

function fixture(raw: string, managerOverrides: Record<string, unknown> = {}) {
  const sent: string[] = [];
  const manager = {
    getEffectiveModel: vi.fn(() => ({ provider: 'p', model: 'm' })),
    listAvailableModels: vi.fn(async () => []),
    listModelCatalog: vi.fn(async () => ({ models: [], complete: true })),
    listReasoningEfforts: vi.fn(async () => undefined),
    setModelOverride: vi.fn(async () => ({ kind: 'in-place' })),
    clearModelOverride: vi.fn(async () => {}),
    ...managerOverrides,
  };
  const deps = { manager, config: { textChunkLimit: 4000 } } as unknown as CommandDeps;
  const context = {
    message: { kind: 'c2c', senderId: 'user1', messageId: 'msg1' },
    command: { raw },
    replyTarget: { scope: 'c2c', targetId: 'user1' },
    bot: { sendMarkdown: async (_target: unknown, text: string) => { sent.push(text); } },
  } as unknown as SlashCommandHandlerContext;
  return { manager, sent, context, command: modelCommand(deps) };
}

describe('/model', () => {
  it('parses and validates a reasoning effort by id or display name', async () => {
    const { manager, command, context } = fixture('p/m Strong', {
      listModelCatalog: vi.fn(async () => ({ models: [{ provider: 'p', id: 'm', name: 'Model' }], complete: true })),
      listReasoningEfforts: vi.fn(async () => ({ efforts: [{ id: 'high', name: 'Strong' }] })),
    });

    expect(await command.handler(context)).toContain('推理强度 high');
    expect(manager.setModelOverride).toHaveBeenCalledWith('c2c', 'user1', {
      provider: 'p', model: 'm', reasoningEffort: 'high',
    });
  });

  it('rejects a catalog model outside an available model list', async () => {
    const { manager, command, context } = fixture('p/unknown', {
      listModelCatalog: vi.fn(async () => ({ models: [{ provider: 'p', id: 'm' }], complete: true })),
    });

    expect(await command.handler(context)).toContain('模型不可用');
    expect(manager.setModelOverride).not.toHaveBeenCalled();
  });

  it('does not reject a route when one provider catalog failed', async () => {
    const { manager, command, context } = fixture('p/unknown', {
      listModelCatalog: vi.fn(async () => ({ models: [{ provider: 'other', id: 'model' }], complete: false })),
    });

    expect(await command.handler(context)).toContain('模型已切换');
    expect(manager.setModelOverride).toHaveBeenCalled();
  });

  it('reports model preference persistence failures without claiming a switch', async () => {
    const { command, context } = fixture('p/m', {
      setModelOverride: vi.fn(async () => ({ kind: 'persistence-failed' })),
    });

    const response = await command.handler(context);
    expect(response).toContain('模型偏好写入失败');
    expect(response).not.toContain('模型已切换');
  });

  it('keeps /model reset and shows reasoning levels with provider-grouped models', async () => {
    const { manager, command, context, sent } = fixture('', {
      listModelCatalog: vi.fn(async () => ({ models: [
        { provider: 'p', providerName: 'Provider', id: 'm', name: 'Model' },
      ], complete: true })),
      listReasoningEfforts: vi.fn(async () => ({
        efforts: [{ id: 'high', name: 'Strong' }], defaultEffort: 'high',
      })),
    });

    await command.handler(context);
    expect(sent.join('\n')).toContain('推理强度');
    expect(sent.join('\n')).toContain('Provider (p)');
    expect(sent.join('\n')).toContain('/model p/m high');

    const reset = fixture('reset');
    expect(await reset.command.handler(reset.context)).toContain('已恢复');
    expect(reset.manager.clearModelOverride).toHaveBeenCalledWith('c2c', 'user1');

    const failedReset = fixture('reset', { clearModelOverride: vi.fn(async () => 'persistence-failed') });
    expect(await failedReset.command.handler(failedReset.context)).toContain('模型偏好清除失败');
  });
});
