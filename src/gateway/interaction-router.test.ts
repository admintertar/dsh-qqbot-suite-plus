import { describe, expect, it, vi } from 'vitest';
import type { InteractionEvent } from '@tencent-connect/qqbot-nodejs';
import { handleInteractionEvent, INTERACTION_TYPE, isReplyableInteraction } from './interaction-router.ts';

function event(type: number, data: Record<string, unknown> = {}): InteractionEvent {
  return {
    id: 'interaction-1',
    type,
    version: 1,
    data: { type, resolved: data },
  } as InteractionEvent;
}

function logger() {
  return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

describe('handleInteractionEvent', () => {
  it.each([11, 12])('marks type %i as a passive-reply candidate', type => {
    expect(isReplyableInteraction(event(type))).toBe(true);
  });

  it.each([13, 14, 18, 19, 2001, 2002])('excludes unrelated interaction type %i from passive replies', type => {
    expect(isReplyableInteraction(event(type))).toBe(false);
  });

  it('acknowledges button clicks before dispatch, even when the button is stale', async () => {
    const calls: string[] = [];
    const log = logger();
    const payload = event(INTERACTION_TYPE.BUTTON, { button_data: JSON.stringify({ t: 'question', q: 'old', i: 0 }) });

    await handleInteractionEvent(payload, {
      ack: vi.fn(async (id, code) => { calls.push(`ack:${id}:${code}`); }),
      logger: log,
      target: { questionChannel: { handleInteraction: () => { calls.push('dispatch'); return false; } } },
    });

    expect(calls).toEqual(['ack:interaction-1:0', 'dispatch']);
    expect(log.warn).not.toHaveBeenCalled();
  });

  it('acknowledges quick-menu callbacks without requiring button data', async () => {
    const ack = vi.fn(async () => undefined);
    const log = logger();
    await handleInteractionEvent(event(INTERACTION_TYPE.MENU, { feature_id: 'help' }), { ack, logger: log, target: {} });
    expect(ack).toHaveBeenCalledWith('interaction-1', 0);
    expect(log.info).toHaveBeenCalledWith(expect.stringContaining('feature=help'));
  });

  it('does not acknowledge interaction kinds that the QQ SDK marks as one-way events', async () => {
    const ack = vi.fn(async () => undefined);
    const log = logger();
    await handleInteractionEvent(event(13, { feedback_opt: 'LIKE' }), { ack, logger: log, target: {} });
    expect(ack).not.toHaveBeenCalled();
  });

  it('still dispatches buttons when acknowledgement fails', async () => {
    const ack = vi.fn(async () => { throw new Error('network'); });
    const handleInteraction = vi.fn(() => true);
    const log = logger();
    await handleInteractionEvent(event(INTERACTION_TYPE.BUTTON, { button_data: JSON.stringify({ t: 'approval', d: 'allow' }) }), {
      ack, logger: log, target: { approvalChannel: { handleInteraction } },
    });
    expect(handleInteraction).toHaveBeenCalledOnce();
    expect(log.warn).toHaveBeenCalledWith(expect.stringContaining('interaction ack failed'));
  });

  it('logs channel exceptions after acknowledging', async () => {
    const ack = vi.fn(async () => undefined);
    const log = logger();
    await handleInteractionEvent(event(INTERACTION_TYPE.BUTTON, { button_data: JSON.stringify({ t: 'question', q: 'q', i: 0 }) }), {
      ack, logger: log, target: { questionChannel: { handleInteraction: () => { throw new Error('broken'); } } },
    });
    expect(ack).toHaveBeenCalledBefore(log.error);
    expect(log.error).toHaveBeenCalledWith(expect.stringContaining('interaction handler failed'));
  });
});
