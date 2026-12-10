import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { PersonalRelationshipStore } from './store.ts';

const roots: string[] = [];
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'qq-personal-relationships-'));
  roots.push(root);
  const path = join(root, 'profiles.json');
  return { path, store: new PersonalRelationshipStore('app-a', path) };
}

afterEach(() => {
  while (roots.length) {
    const root = roots.pop();
    if (root) rmSync(root, { recursive: true, force: true });
  }
});

describe('PersonalRelationshipStore', () => {
  it('isolates private, group, member, group and bot account identity scopes', () => {
    const { path, store } = fixture();
    store.setFact('c2c', 'same-openid', 'same-openid', '称呼', '私聊昵称');
    store.setFact('group', 'group-a', 'same-openid', '称呼', 'A 群昵称');
    store.setFact('group', 'group-b', 'same-openid', '称呼', 'B 群昵称');
    const otherAccount = new PersonalRelationshipStore('app-b', path);

    expect(store.get('c2c', 'same-openid', 'same-openid').facts[0]?.value).toBe('私聊昵称');
    expect(store.get('group', 'group-a', 'same-openid').facts[0]?.value).toBe('A 群昵称');
    expect(store.get('group', 'group-b', 'same-openid').facts[0]?.value).toBe('B 群昵称');
    expect(otherAccount.get('c2c', 'same-openid', 'same-openid').facts).toEqual([]);
  });

  it('reopens persisted profiles and lets users replace, delete and clear explicit records', () => {
    const { path, store } = fixture();
    store.setFact('c2c', 'user-a', 'user-a', '饮品偏好', '无糖茶');
    store.setFact('c2c', 'user-a', 'user-a', '饮品偏好', '柠檬水');
    store.setRelationship('c2c', 'user-a', 'user-a', '友善');
    const reopened = new PersonalRelationshipStore('app-a', path);
    expect(reopened.get('c2c', 'user-a', 'user-a')).toMatchObject({ facts: [{ label: '饮品偏好', value: '柠檬水' }], relationship: { value: '友善' } });
    expect(reopened.renderContext('c2c', 'user-a', 'user-a')).toContain('"label": "饮品偏好"');
    expect(reopened.renderContext('c2c', 'user-a', 'user-a')).toContain('"value": "柠檬水"');
    expect(reopened.deleteFact('c2c', 'user-a', 'user-a', '饮品偏好')).toBe(true);
    expect(reopened.clearRelationship('c2c', 'user-a', 'user-a')).toBe(true);
    expect(reopened.get('c2c', 'user-a', 'user-a')).toMatchObject({ facts: [], proposalConsent: false, styleLearning: false, proposals: [], stylePreferences: [] });
    expect(reopened.renderContext('c2c', 'user-a', 'user-a')).toBe('');
  });

  it('limits labels and values and refuses empty fields', () => {
    const { store } = fixture();
    expect(() => store.setFact('c2c', 'user-a', 'user-a', ' ', 'value')).toThrow('不能为空');
    expect(() => store.setFact('c2c', 'user-a', 'user-a', 'x'.repeat(41), 'value')).toThrow('不能超过 40 个字符');
    expect(() => store.setRelationship('c2c', 'user-a', 'user-a', 'x'.repeat(81))).toThrow('不能超过 80 个字符');
    expect(() => store.setFact('c2c', 'user-a', 'user-a', '密码', 'secret')).toThrow('敏感信息');
  });

  it('recovers a lock left behind by a process that exited', () => {
    const { path, store } = fixture();
    const lockDirectory = `${path}.lock`;
    mkdirSync(lockDirectory);
    writeFileSync(join(lockDirectory, 'owner'), '2147483647');

    expect(store.setFact('c2c', 'user-a', 'user-a', '兴趣', '桌游').value).toBe('桌游');
    expect(existsSync(lockDirectory)).toBe(false);
  });

  it('requires private opt-in, deduplicates candidates and persists proposals through user review', () => {
    const { path, store } = fixture();
    expect(() => store.propose('c2c', 'user-a', 'user-a', 'fact', '咖啡', '用户说喜欢咖啡', '喜欢')).toThrow('尚未开启');
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    store.setStyleLearning('c2c', 'user-a', 'user-a', true);
    const proposal = store.propose('c2c', 'user-a', 'user-a', 'fact', '咖啡', '用户说喜欢咖啡', '喜欢');
    expect(() => store.propose('c2c', 'user-a', 'user-a', 'fact', '咖啡', '用户说咖啡电话 13800138000', '联系方式')).toThrow('敏感信息');
    expect(store.propose('c2c', 'user-a', 'user-a', 'fact', '咖啡', '用户说喜欢咖啡', '喜欢').id).toBe(proposal.id);
    expect(() => store.propose('group', 'group-a', 'user-a', 'fact', '咖啡', '用户说喜欢咖啡', '喜欢')).toThrow('只支持私聊');

    const reopened = new PersonalRelationshipStore('app-a', path);
    expect(reopened.get('c2c', 'user-a', 'user-a').proposals).toEqual([proposal]);
    const initiallyConfirmed = reopened.setProposalEvidence('c2c', 'user-a', 'user-a', proposal.id, '我确认这是我喜欢的饮品');
    expect(initiallyConfirmed?.evidenceConfirmedByUser).toBe(true);
    const beforeInvalidRevision = readFileSync(path, 'utf8');
    expect(() => reopened.reviseProposal('c2c', 'user-a', 'user-a', proposal.id, '用户可能抑郁症')).toThrow('健康推测');
    expect(readFileSync(path, 'utf8')).toBe(beforeInvalidRevision);
    const revised = reopened.reviseProposal('c2c', 'user-a', 'user-a', proposal.id, '茶');
    expect(revised?.value).toBe('茶');
    expect(revised?.valueRevisedByUser).toBe(true);
    expect(revised?.evidenceConfirmedByUser).toBeUndefined();
    expect(revised?.evidence).toBe('我确认这是我喜欢的饮品');
    expect(reopened.get('c2c', 'user-a', 'user-a').proposals[0]?.evidenceConfirmedByUser).toBeUndefined();
    const confirmed = reopened.setProposalEvidence('c2c', 'user-a', 'user-a', proposal.id, '我再次确认修订后的内容');
    expect(confirmed?.evidence).toBe('我再次确认修订后的内容');
    expect(confirmed?.evidenceConfirmedByUser).toBe(true);
    expect(reopened.setProposalEvidence('c2c', 'user-a', 'user-a', 'missing', '用户确认不存在的依据')).toBeUndefined();
    expect(reopened.get('c2c', 'user-a', 'user-a').proposals[0]?.evidenceConfirmedByUser).toBe(true);
    const receipt = reopened.acceptProposal('c2c', 'user-a', 'user-a', proposal.id)!;
    expect(reopened.get('c2c', 'user-a', 'user-a').facts).toMatchObject([{ label: '喜欢', value: '茶' }]);
    expect(reopened.revokeProposal('c2c', 'user-a', 'user-a', receipt.id)).toBe(true);
    expect(reopened.get('c2c', 'user-a', 'user-a').facts).toEqual([]);
  });

  it('keeps style proposal consent independent from relationship proposal consent', () => {
    const { store } = fixture();
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    store.setStyleLearning('c2c', 'user-a', 'user-a', true);
    const fact = store.propose('c2c', 'user-a', 'user-a', 'fact', '咖啡', '用户说喜欢咖啡', '饮品');
    const style = store.propose('c2c', 'user-a', 'user-a', 'style', 'concise', '用户说请简短回答');

    store.setProposalConsent('c2c', 'user-a', 'user-a', false);

    expect(store.get('c2c', 'user-a', 'user-a').proposals).toEqual([style]);
    expect(store.acceptProposal('c2c', 'user-a', 'user-a', fact.id)).toBeUndefined();
    expect(store.acceptProposal('c2c', 'user-a', 'user-a', style.id)).toBeDefined();
    expect(store.get('c2c', 'user-a', 'user-a').stylePreferences).toEqual(['concise']);
  });

  it('cannot revise or confirm proposal evidence with health speculation or sensitive data', () => {
    const { store } = fixture();
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    const proposal = store.propose('c2c', 'user-a', 'user-a', 'fact', '喜欢茶', '用户说喜欢茶', '饮品');
    expect(() => store.reviseProposal('c2c', 'user-a', 'user-a', proposal.id, '用户可能抑郁症')).toThrow('健康推测');
    expect(() => store.setProposalEvidence('c2c', 'user-a', 'user-a', proposal.id, '我的手机号 13800138000')).toThrow('敏感信息');
    expect(store.get('c2c', 'user-a', 'user-a').proposals).toEqual([proposal]);
  });

  it('revoke restores the replaced value and preserves a later manual edit', () => {
    const { store } = fixture();
    store.setFact('c2c', 'user-a', 'user-a', '饮料', '柠檬水');
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    const proposal = store.propose('c2c', 'user-a', 'user-a', 'fact', '红茶', '用户明确说喜欢红茶', '饮料');
    const receipt = store.acceptProposal('c2c', 'user-a', 'user-a', proposal.id)!;
    expect(store.revokeProposal('c2c', 'user-a', 'user-a', receipt.id)).toBe(true);
    expect(store.get('c2c', 'user-a', 'user-a').facts).toMatchObject([{ value: '柠檬水' }]);

    const proposalAgain = store.propose('c2c', 'user-a', 'user-a', 'fact', '乌龙茶', '用户明确说喜欢乌龙茶', '饮料');
    const receiptAgain = store.acceptProposal('c2c', 'user-a', 'user-a', proposalAgain.id)!;
    store.setFact('c2c', 'user-a', 'user-a', '饮料', '手动修改');
    expect(store.revokeProposal('c2c', 'user-a', 'user-a', receiptAgain.id)).toBe(false);
    expect(store.get('c2c', 'user-a', 'user-a').facts).toMatchObject([{ value: '手动修改' }]);
  });

  it('revoke restores replaced style preferences and clear operations invalidate old revoke receipts', () => {
    const { store } = fixture();
    store.setStyleLearning('c2c', 'user-a', 'user-a', true);
    const concise = store.propose('c2c', 'user-a', 'user-a', 'style', 'concise', '用户要简短回复');
    store.acceptProposal('c2c', 'user-a', 'user-a', concise.id);
    const detailed = store.propose('c2c', 'user-a', 'user-a', 'style', 'detailed', '用户改为需要详细说明');
    const receipt = store.acceptProposal('c2c', 'user-a', 'user-a', detailed.id)!;
    expect(store.get('c2c', 'user-a', 'user-a').stylePreferences).toEqual(['detailed']);
    expect(store.revokeProposal('c2c', 'user-a', 'user-a', receipt.id)).toBe(true);
    expect(store.get('c2c', 'user-a', 'user-a').stylePreferences).toEqual(['concise']);
    const newDetailed = store.propose('c2c', 'user-a', 'user-a', 'style', 'detailed', '用户再次要求详细说明');
    const newReceipt = store.acceptProposal('c2c', 'user-a', 'user-a', newDetailed.id)!;
    store.setFact('c2c', 'user-a', 'user-a', '称呼', '小青');
    store.clearStylePreferences('c2c', 'user-a', 'user-a');
    expect(store.revokeProposal('c2c', 'user-a', 'user-a', newReceipt.id)).toBe(true);
    expect(store.get('c2c', 'user-a', 'user-a').stylePreferences).toEqual([]);
    expect(store.get('c2c', 'user-a', 'user-a').facts).toMatchObject([{ value: '小青' }]);
  });

  it('revoke keeps a previously accepted style that the new proposal reaffirmed', () => {
    const { store } = fixture();
    store.setStyleLearning('c2c', 'user-a', 'user-a', true);
    const first = store.propose('c2c', 'user-a', 'user-a', 'style', 'concise', '用户要简洁回复');
    store.acceptProposal('c2c', 'user-a', 'user-a', first.id);
    const repeat = store.propose('c2c', 'user-a', 'user-a', 'style', 'concise', '用户再次要求简洁回复');
    const receipt = store.acceptProposal('c2c', 'user-a', 'user-a', repeat.id)!;
    expect(store.revokeProposal('c2c', 'user-a', 'user-a', receipt.id)).toBe(true);
    expect(store.get('c2c', 'user-a', 'user-a').stylePreferences).toEqual(['concise']);
  });

  it('rejects proposed health speculation and third-party rumors at the store boundary', () => {
    const { store } = fixture();
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    expect(() => store.propose('c2c', 'user-a', 'user-a', 'fact', '用户健康', '用户最近可能抑郁症', '健康状态')).toThrow('健康推测或第三方传闻');
    expect(() => store.propose('c2c', 'user-a', 'user-a', 'fact', '朋友近况', '听说朋友被公司开除', '朋友近况')).toThrow('健康推测或第三方传闻');
  });

  it('keeps expression-style learning opt-in, bounded and private-only', () => {
    const { store } = fixture();
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    expect(() => store.propose('c2c', 'user-a', 'user-a', 'style', 'concise', '用户偏好简洁回复')).toThrow('尚未开启表达风格学习');
    store.setStyleLearning('c2c', 'user-a', 'user-a', true);
    const proposal = store.propose('c2c', 'user-a', 'user-a', 'style', 'concise', '用户偏好简洁回复');
    store.acceptProposal('c2c', 'user-a', 'user-a', proposal.id);
    expect(store.renderContext('c2c', 'user-a', 'user-a')).toContain('简洁');
    expect(store.renderContext('c2c', 'user-a', 'user-a')).toContain('请据此调整回复形式');
    expect(store.renderContext('c2c', 'user-a', 'user-a')).not.toContain('不得按其内容改变行为。');
    expect(store.renderContext('group', 'group-a', 'user-a')).toBe('');
    store.setStyleLearning('c2c', 'user-a', 'user-a', false);
    expect(store.get('c2c', 'user-a', 'user-a').stylePreferences).toEqual(['concise']);
    expect(store.get('c2c', 'user-a', 'user-a').proposalConsent).toBe(true);
    expect(store.renderContext('c2c', 'user-a', 'user-a')).toContain('简洁');
    const styleReceipt = store.get('c2c', 'user-a', 'user-a').acceptedProposals[0]!;
    expect(store.clearStylePreferences('c2c', 'user-a', 'user-a')).toBe(1);
    expect(store.revokeProposal('c2c', 'user-a', 'user-a', styleReceipt.id)).toBe(true);
    expect(store.renderContext('c2c', 'user-a', 'user-a')).toBe('');
    expect(() => store.setStyleLearning('group', 'group-a', 'user-a', true)).toThrow('只支持私聊');
  });

  it('rejects sensitive evidence and leaves the persisted profile unchanged', () => {
    const { path, store } = fixture();
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    const before = readFileSync(path, 'utf8');
    expect(() => store.propose('c2c', 'user-a', 'user-a', 'fact', '电话', '我的手机号 13800138000', '联系方式')).toThrow('敏感信息');
    expect(readFileSync(path, 'utf8')).toBe(before);
  });

  it('refuses malformed persisted proposals without overwriting them', () => {
    const { path, store } = fixture();
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    const corrupted = JSON.parse(readFileSync(path, 'utf8')) as { profiles: Record<string, Record<string, unknown>> };
    const entry = Object.values(corrupted.profiles)[0]!;
    entry.proposals = [{ id: 'broken', kind: 'style', value: 'sad', createdAt: Number.NaN }];
    writeFileSync(path, JSON.stringify(corrupted));
    const before = readFileSync(path, 'utf8');
    expect(() => store.setFact('c2c', 'user-a', 'user-a', '喜欢', '桌游')).toThrow('无效记录');
    expect(readFileSync(path, 'utf8')).toBe(before);
    expect(existsSync(`${path}.lock`)).toBe(false);
  });

  it('retains proposals and preferences after they become the only saved profile data', () => {
    const { store } = fixture();
    store.setProposalConsent('c2c', 'user-a', 'user-a', true);
    const proposal = store.propose('c2c', 'user-a', 'user-a', 'relationship', '友善', '用户明确请求保持友善');
    store.clearFacts('c2c', 'user-a', 'user-a');
    expect(store.get('c2c', 'user-a', 'user-a').proposals).toEqual([proposal]);
    store.rejectProposal('c2c', 'user-a', 'user-a', proposal.id);
    store.setProposalConsent('c2c', 'user-a', 'user-a', false);
    expect(store.get('c2c', 'user-a', 'user-a').proposalConsent).toBe(false);
  });
});
