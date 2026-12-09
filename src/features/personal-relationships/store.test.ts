import { afterEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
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
    expect(reopened.get('c2c', 'user-a', 'user-a')).toEqual({ facts: [] });
    expect(reopened.renderContext('c2c', 'user-a', 'user-a')).toBe('');
  });

  it('limits labels and values and refuses empty fields', () => {
    const { store } = fixture();
    expect(() => store.setFact('c2c', 'user-a', 'user-a', ' ', 'value')).toThrow('不能为空');
    expect(() => store.setFact('c2c', 'user-a', 'user-a', 'x'.repeat(41), 'value')).toThrow('不能超过 40 个字符');
    expect(() => store.setRelationship('c2c', 'user-a', 'user-a', 'x'.repeat(81))).toThrow('不能超过 80 个字符');
    expect(() => store.setFact('c2c', 'user-a', 'user-a', '密码', 'secret')).toThrow('敏感信息');
  });
});
