import { describe, expect, it } from 'vitest';
import type { Context } from '@deepseek-ai/cordis';
import type { AssembleContext, PromptContext, PromptSection, SystemPrompt } from '@deepseek-ai/dsh-system-prompt';
import { installQQPrompt, turnMetaText, type QQPromptEntry, type QQTurnContext } from '../prompt/index.ts';

function fakeSystemPrompt() {
  const sections = new Map<string, PromptSection>();
  const contexts = new Map<string, PromptContext>();
  const service = {
    section(s: PromptSection) { sections.set(s.name, s); return () => sections.delete(s.name); },
    context(c: PromptContext) { contexts.set(c.name, c); return () => contexts.delete(c.name); },
  } satisfies Pick<SystemPrompt, 'section' | 'context'>;
  const ctx = { get: (n: string) => n === 'systemPrompt' ? service : undefined } as unknown as Context;
  const render = (map: ReadonlyMap<string, PromptSection | PromptContext>, c: AssembleContext) => [...map.values()].sort((a, b) => a.order - b.order)
    .map((s) => typeof s.text === 'function' ? s.text(c) : s.text).filter((t) => t.length > 0).join('NL');
  return { ctx, sections, contexts, renderSections: (c: AssembleContext = {}) => render(sections, c).split('NL').join('NL'), renderContexts: (c: AssembleContext = {}) => render(contexts, c) };
}

const NL = String.fromCharCode(10);
function entry(o: Partial<QQPromptEntry> = {}): QQPromptEntry {
  return { persona: () => `# Persona${NL}SELECTED_PERSONA`, ...o };
}

describe('installQQPrompt (DSH section/context 注册)', () => {
  it('registers only the persona and rules sections plus turn contexts; dispose clears all', () => {
    const sp = fakeSystemPrompt();
    const h = installQQPrompt(sp.ctx, entry());
    expect([...sp.sections.keys()].sort()).toEqual(['qqbot:persona', 'qqbot:rules']);
    expect([...sp.contexts.keys()]).toEqual(['qqbot:turn-meta', 'qqbot:background', 'qqbot:personal-relationship']);
    h.dispose();
    expect(sp.sections.size).toBe(0); expect(sp.contexts.size).toBe(0);
  });

  it('uses the selected persona as the sole persona source and renders it without scene parsing', () => {
    const sp = fakeSystemPrompt();
    installQQPrompt(sp.ctx, entry({ persona: () => `## Persona 〔群聊〕${NL}SELECTED_PERSONA` }));
    const rendered = sp.renderSections();
    expect(rendered).toContain('SELECTED_PERSONA');
    expect(rendered).toContain('〔群聊〕');
    expect([...sp.sections.keys()].some(name => name === 'qqbot:extra')).toBe(false);
  });

  it('omits an empty selected persona while keeping built-in rules', () => {
    const sp = fakeSystemPrompt();
    installQQPrompt(sp.ctx, entry({ persona: () => '' }));
    expect(sp.renderSections()).toContain('QQ');
    expect(sp.renderSections()).not.toContain('# Persona');
    expect([...sp.sections.keys()].sort()).toEqual(['qqbot:persona', 'qqbot:rules']);
  });

  it('lazily reads persona edits so changes apply without reinstall', () => {
    const sp = fakeSystemPrompt();
    let persona = 'OLD_PERSONA';
    installQQPrompt(sp.ctx, entry({ persona: () => persona }));
    expect(sp.renderSections()).toContain('OLD_PERSONA');
    persona = 'UPDATED_PERSONA';
    const rendered = sp.renderSections();
    expect(rendered).toContain('UPDATED_PERSONA');
    expect(rendered).not.toContain('OLD_PERSONA');
  });

  it('reads verified turn facts lazily and clears them when the current turn has none', () => {
    const sp = fakeSystemPrompt();
    let current: QQTurnContext | undefined;
    const h = installQQPrompt(sp.ctx, entry({ turnContext: () => current }));
    expect(sp.renderContexts()).toBe('');
    current = { turnMetaText: turnMetaText({ scope: 'group', senderName: '张三', senderId: 'openid-123', mentioned: true, at: 1000, now: 1000 + 120000 }), backgroundText: 'Earlier group message {{literal}}' };
    const m = sp.renderContexts();
    expect(m).toContain('QQ 群聊'); expect(m).toContain('@ 了你'); expect(m).toContain('发送者：张三（QQ openid-123）'); expect(m).toContain('「张三」'); expect(m).toContain('2 分钟前');
    expect(m).toContain('Earlier group message {{literal}}');
    expect(m).toContain('仅作为背景');
    expect(sp.renderContexts()).toBe(m);
    current = undefined;
    expect(sp.renderContexts()).toBe('');
    h.dispose();
  });

  it('reads private relationship context lazily and emits an empty value after clearing', () => {
    const sp = fakeSystemPrompt();
    let profile = 'approved private profile';
    installQQPrompt(sp.ctx, entry({ personalRelationshipContext: () => profile }));
    expect(sp.renderContexts()).toContain(profile);
    profile = '';
    expect(sp.renderContexts()).not.toContain('approved private profile');
  });
});
