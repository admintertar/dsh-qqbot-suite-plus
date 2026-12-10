import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ConfigSchema } from '../config.ts';
import { commandAccessError } from './auth.ts';
import { buildCommandList, describeCommands } from './index.ts';
import type { CommandDeps } from './types.ts';
import type { SlashCommandHandlerContext } from '@tencent-connect/qqbot-nodejs';
import { AccountAccessService } from '../runtime/account-service.ts';
import { MemberStore } from '../runtime/member-store.ts';

vi.mock('../shared/index.ts', async original => ({ ...await original<object>(), getProfileDir: () => undefined }));

const roots: string[] = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'qq-command-access-'));
  roots.push(root);
  const store = new MemberStore(root, 'test-app');
  store.claimOwner('member', { nickname: '', scene: 'c2c', sceneName: '', claimedAt: 0 });
  const config = ConfigSchema({ appId: 'test-app', appSecret: 'not-a-real-secret' });
  // Keep disk state isolated while using the production authorization and command wrappers.
  const service = Object.assign(Object.create(AccountAccessService.prototype) as AccountAccessService, { config, store });
  const deps = { manager: { accountAccess: service, personalRelationships: { get: vi.fn(() => ({ facts: [], proposals: [], acceptedProposals: [], stylePreferences: [], proposalConsent: false, styleLearning: false, stylePreferenceRevisions: {} })) } }, config, logger: { warn: vi.fn() } } as unknown as CommandDeps;
  const context = (senderId?: string) => ({ message: { senderId, kind: 'c2c' } }) as SlashCommandHandlerContext;
  return { store, service, config, deps, context, root };
}

describe('QQ slash-command access modes', () => {
  it('defaults missing command policy to deny and rejects missing identities and unknown modes', () => {
    expect(commandAccessError(undefined, 'member', true)).toContain('白名单');
    expect(commandAccessError(undefined, 'outsider', false)).toContain('白名单');
    expect(commandAccessError(undefined, undefined, false)).toContain('身份');
    expect(commandAccessError('open', undefined, true)).toContain('身份');
    expect(commandAccessError('unexpected', 'member', true)).toBeDefined();
  });

  it('defaults commands to an empty owner allowlist while keeping profile private-scoped', async () => {
    const { deps, context } = fixture();
    const ping = buildCommandList(deps).find(command => command.name === 'bot-ping')!;
    expect(await ping.handler(context('outsider'))).toContain('白名单');
    expect(describeCommands(deps).find(command => command.name === 'bot-profile')?.scope).toBe('c2c');
    expect(describeCommands(deps).filter(command => command.name !== 'bot-profile').every(command => command.scope === 'owner')).toBe(true);
  });

  it('allows ordinary commands when explicitly configured open', async () => {
    const { deps, config, context } = fixture();
    config.access.commandMode = 'open';
    const ping = buildCommandList(deps).find(command => command.name === 'bot-ping')!;
    expect(await ping.handler(context('outsider'))).toContain('pong');
    expect(describeCommands(deps).find(command => command.name === 'bot-profile')?.scope).toBe('c2c');
    expect(describeCommands(deps).filter(command => command.name !== 'bot-profile').every(command => command.scope === 'all')).toBe(true);
  });

  it('allows admitted non-owners to manage only their own profile under command allowlist mode', async () => {
    const { deps, config, context } = fixture();
    Object.assign(deps.config, { textChunkLimit: 4000 });
    const responses: string[] = [];
    const commandContext = {
      ...context('admitted-user'),
      command: { raw: '' },
      replyTarget: { scope: 'c2c', targetId: 'admitted-user' },
      bot: { sendMarkdown: async (_target: unknown, text: string) => { responses.push(text); } },
    } as unknown as SlashCommandHandlerContext;
    const commands = buildCommandList(deps);
    const profile = commands.find(command => command.name === 'bot-profile')!;
    const ping = commands.find(command => command.name === 'bot-ping')!;

    config.access.commandMode = 'allowlist';
    expect(await profile.handler(commandContext)).toEqual({ kind: 'noop' });
    expect(responses.join('\n')).toContain('我的关系资料');
    expect(await ping.handler(context('admitted-user'))).toContain('白名单');

    expect(await profile.handler({ ...commandContext, message: { ...commandContext.message, senderId: undefined } })).toContain('身份');
    config.access.commandMode = 'disabled';
    expect(await profile.handler(commandContext)).toContain('关闭');
  });

  it.each(['c2c', 'group'] as const)('checks %s query/help/mutation handlers before execution', async kind => {
    const { deps, config, context } = fixture();
    const list = buildCommandList(deps);
    for (const mode of ['allowlist', 'disabled'] as const) {
      config.access.commandMode = mode;
      for (const command of list.filter(item => !item.selfService)) {
        const ctx = context('outsider');
        ctx.message.kind = kind;
        expect(await command.handler(ctx)).toContain(mode === 'disabled' ? '关闭' : '白名单');
      }
    }
    // Even a previously allowed identity cannot bypass disabled mode.
    expect(await list[0]!.handler(context('member'))).toContain('关闭');
  });

  it('rechecks the current policy for an existing handler after mode changes and revocation', async () => {
    const { deps, config, context, store } = fixture();
    const ping = buildCommandList(deps).find(command => command.name === 'bot-ping')!;
    config.access.commandMode = 'allowlist';
    expect(await ping.handler(context('outsider'))).toContain('白名单');
    config.access.commandMode = 'open';
    expect(await ping.handler(context('outsider'))).toContain('pong');
    config.access.commandMode = 'allowlist';
    expect(await ping.handler(context('member'))).toContain('pong');
    store.revokeOwner('member');
    expect(await ping.handler(context('member'))).toContain('白名单');
    config.access.commandMode = 'disabled';
    expect(await ping.handler(context('member'))).toContain('关闭');
  });

  it('preserves the whitelist across mode switches and a store restart', () => {
    const { config, store, root } = fixture();
    for (const mode of ['open', 'disabled', 'allowlist'] as const) {
      config.access.commandMode = mode;
      expect(store.ownerIds()).toEqual(['member']);
    }
    expect(new MemberStore(root, 'test-app').ownerIds()).toEqual(['member']);
  });

  it('reports the effective policy in the command catalog while retaining aliases', () => {
    const { config, deps } = fixture();
    for (const [mode, scope] of [['open', 'all'], ['allowlist', 'owner'], ['disabled', 'disabled']] as const) {
      config.access.commandMode = mode;
      const commands = describeCommands(deps);
      expect(commands.find(command => command.name === 'bot-profile')?.scope).toBe(scope === 'disabled' ? 'disabled' : 'c2c');
      expect(commands.filter(command => command.name !== 'bot-profile').every(command => command.scope === scope)).toBe(true);
      expect(commands.find(command => command.name === 'new')?.aliases).toEqual(expect.arrayContaining(['reset', 'clear']));
      expect(commands.some(command => command.name === 'bot-me')).toBe(true);
    }
    config.access.commandMode = undefined;
    const defaults = describeCommands(deps);
    expect(defaults.find(command => command.name === 'bot-profile')?.scope).toBe('c2c');
    expect(defaults.filter(command => command.name !== 'bot-profile').every(command => command.scope === 'owner')).toBe(true);
  });
  it('uses the configured whitelist kind instead of stale member display metadata', () => {
    const { config, store, service } = fixture();
    config.access.groupAllow = ['group-id'];
    config.access.c2cAllow = ['private-id'];
    store.claimOwner('group-id', { nickname: 'Test group', scene: 'c2c', sceneName: '', claimedAt: 0 });
    store.claimOwner('private-id', { nickname: 'Test user', scene: 'group', sceneName: '', claimedAt: 0 });
    Object.assign(service, { pairing: { listChallenges: () => [] } });
    const snapshot = service.pairStatus();
    expect(snapshot.allowGroup[0]?.scene).toBe('group');
    expect(snapshot.allowC2c[0]?.scene).toBe('c2c');
  });

});
