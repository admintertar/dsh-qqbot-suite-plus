import type { SessionRecord } from '../../session/types.ts';

interface UserMessageEvent {
  type?: unknown;
  data?: {
    source?: { kind?: unknown };
    content?: Array<{ type?: unknown; text?: unknown }>;
  };
}

/** A proposal may cite only text from an actual user-originated private message. */
export function hasPrivateUserEvidence(record: SessionRecord, evidence: string): boolean {
  const quote = evidence.trim();
  if (!quote) return false;

  const events = record.agent.session.snapshotEvents() as readonly UserMessageEvent[];
  return events.some(event => {
    if (event.type !== 'user/message' || event.data?.source?.kind !== 'user') return false;
    const content = (event.data.content ?? [])
      .filter(block => block.type === 'text' && typeof block.text === 'string')
      .map(block => block.text as string)
      .join('\n');
    return content.includes(quote);
  });
}
