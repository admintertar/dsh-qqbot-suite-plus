import { useEffect } from 'react';
import clsx, { type ClassValue } from 'clsx';
import bindStyles from './bind.module.css';
import configStyles from './config.module.css';
import pairingStyles from './pairing.module.css';
import comboStyles from './combobox.module.css';

type ModuleStyles = Record<string, string> & { __css?: string };

function scopedClassNames(styles: ModuleStyles, ...names: ClassValue[]): string {
  return clsx(...names).split(/\s+/).map(name => styles[name] ?? name).filter(Boolean).join(' ');
}

/** Install only the CSS Module used by the mounted plugin surface. */
function retainStyles(scope: string, stylesheet: string | undefined): () => void {
  if (typeof document === 'undefined' || stylesheet === undefined) return () => undefined;
  const key = `dsh-qqbot-suite-plus/${scope}`;
  const existing = document.querySelector<HTMLStyleElement>(`style[data-plugin-css="${key}"]`);
  const style = existing ?? document.createElement('style');
  if (style.textContent !== stylesheet) style.textContent = stylesheet;
  if (existing === null) {
    style.dataset.pluginCss = key;
    document.head.appendChild(style);
  }
  style.dataset.users = String(Number(style.dataset.users ?? 0) + 1);
  return () => {
    const remaining = Number(style.dataset.users ?? 1) - 1;
    if (remaining <= 0) style.remove();
    else style.dataset.users = String(remaining);
  };
}

export const bindCss = bindStyles;
export const configCss = { ...configStyles, ...comboStyles };
export const pairingCss = pairingStyles;
export const bindClass = (...names: ClassValue[]): string => scopedClassNames(bindStyles as ModuleStyles, ...names);
export const configClass = (...names: ClassValue[]): string => scopedClassNames(configCss as ModuleStyles, ...names);
export const pairingClass = (...names: ClassValue[]): string => scopedClassNames(pairingStyles as ModuleStyles, ...names);

export function installBindPanelStyles(): () => void {
  return retainStyles('bind', (bindStyles as ModuleStyles).__css);
}

export function useBindPanelStyles(): void {
  useEffect(() => retainStyles('bind', (bindStyles as ModuleStyles).__css), []);
}

export function useConfigPanelStyles(): void {
  useEffect(() => retainStyles('config', [
    (configStyles as ModuleStyles).__css,
    (comboStyles as ModuleStyles).__css,
  ].filter(Boolean).join('\n')), []);
}

export function usePairingStyles(): void {
  useEffect(() => retainStyles('pairing', (pairingStyles as ModuleStyles).__css), []);
}
