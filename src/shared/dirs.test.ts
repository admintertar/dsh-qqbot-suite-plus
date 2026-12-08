import { describe, expect, it } from 'vitest';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { expandHomePath, resolveAgentCwd, resolvePluginHome } from './dirs.ts';

describe('plugin data root', () => {
  it('keeps the existing home when no separate data directory is requested', () => {
    expect(resolvePluginHome(undefined, resolve('test-home'))).toBe(resolve('test-home', '.dsh-qqbot'));
    expect(resolvePluginHome('', resolve('test-home'))).toBe(resolve('test-home', '.dsh-qqbot'));
  });

  it('separates two instances without changing the process home', () => {
    expect(resolvePluginHome(resolve('profile-a', 'qqbot'), resolve('test-home'))).toBe(resolve('profile-a', 'qqbot'));
    expect(resolvePluginHome(resolve('profile-b', 'qqbot'), resolve('test-home'))).toBe(resolve('profile-b', 'qqbot'));
  });

  it('rejects a relative directory rather than storing preferences under the launch cwd', () => {
    expect(() => resolvePluginHome('qqbot-data', resolve('test-home'))).toThrow('absolute path');
  });
});

describe('legacy Agent working directory', () => {
  it('resolves an explicit relative directory against the original Host launch directory', () => {
    expect(resolveAgentCwd('./workspace')).toBe(resolve(process.cwd(), 'workspace'));
    expect(resolveAgentCwd('../other/project')).toBe(resolve(process.cwd(), '../other/project'));
  });
  it('preserves absolute paths', () => {
    const absolute = resolve('qq-workspace');
    expect(resolveAgentCwd(absolute)).toBe(absolute);
    expect(resolveAgentCwd(` ${absolute} `)).toBe(absolute);
  });
  it('expands a leading ~ to the home directory and keeps ~user literal', () => {
    const home = homedir();
    expect(resolveAgentCwd('~')).toBe(home);
    expect(resolveAgentCwd('~/projects')).toBe(resolve(home, 'projects'));
    // `~/` 之后一律相对家目录，不会被当成绝对路径
    expect(resolveAgentCwd('~//etc')).toBe(resolve(home, 'etc'));
    expect(resolveAgentCwd('~alice/work')).toBe(resolve(process.cwd(), '~alice/work'));
  });
});

describe('home-relative send roots', () => {
  it('expands home-relative roots and leaves the original spelling of other roots intact', () => {
    const home = homedir();
    expect(expandHomePath('~')).toBe(home);
    expect(expandHomePath('~/projects')).toBe(resolve(home, 'projects'));
    expect(expandHomePath('~\\projects')).toBe(process.platform === 'win32' ? resolve(home, 'projects') : '~\\projects');
    expect(expandHomePath('~alice/projects')).toBe('~alice/projects');
    expect(expandHomePath('/alias/../photos')).toBe('/alias/../photos');
    expect(expandHomePath('')).toBe('');
  });
});
