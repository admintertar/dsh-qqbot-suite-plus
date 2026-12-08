/** The browser can be on a different OS from the DSH host. Older hosts omit the style. */
export type HostPathStyle = 'windows' | 'posix';

export function extraRootError(raw: string, style?: HostPathStyle): string | null {
  // Check before trimming so a tab or newline cannot turn into a different allowed directory.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(raw)) return '路径不能包含控制字符。';
  const path = raw.trim();
  if (!path) return '请输入目录路径，或删除空目录项。';
  if (path.length > 4096) return '路径长度不能超过 4096 个字符。';
  if (path === '~' || path.startsWith('~/') || (style !== 'posix' && path.startsWith('~\\'))) return null;
  if (style !== 'windows' && path.startsWith('/')) return null;
  if (style !== 'posix' && (path.startsWith('/') || path.startsWith('\\') || /^[A-Za-z]:[\\/]/.test(path))) return null;
  return '请输入宿主上的绝对路径，或以 ~/ 开头的路径。';
}

/** Validate once, preserving invalid legacy strings only while their original occurrence remains. */
export function prepareExtraRoots(roots: readonly string[], previous: readonly string[], style?: HostPathStyle): { roots: string[]; error: string | null } {
  const existing = [...previous];
  const normalized: string[] = [];
  for (const root of roots) {
    if (!root.trim()) {
      const blankIndex = existing.indexOf(root);
      if (blankIndex === -1) return { roots: [...roots], error: '请输入目录路径，或删除空目录项。' };
      existing.splice(blankIndex, 1);
      normalized.push(root);
      continue;
    }
    const error = extraRootError(root, style);
    if (error) {
      const index = existing.indexOf(root);
      if (index === -1) return { roots: [...roots], error };
      existing.splice(index, 1);
      normalized.push(root);
    } else if (root.trim()) {
      normalized.push(root.trim());
    }
  }
  return { roots: normalized, error: null };
}
