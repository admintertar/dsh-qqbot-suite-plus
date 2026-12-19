import { createElement, type ReactNode } from 'react';
import { configClass } from './styles.ts';

/** Shared geometry for the settings tabs, matching DSH General settings. */
export function SettingRow({ label, help, htmlFor, children, last = false }: {
  label: string; help?: ReactNode; htmlFor?: string; children?: ReactNode; last?: boolean;
}): ReactNode {
  return createElement('div', { className: configClass('imqb-cfg-field', last && 'imqb-cfg-field--last') },
    createElement('div', { className: configClass('imqb-cfg-caption') },
      htmlFor ? createElement('label', { className: configClass('imqb-cfg-label'), htmlFor }, label)
        : createElement('span', { className: configClass('imqb-cfg-label') }, label),
      help ? createElement('p', { className: configClass('imqb-cfg-hint') }, help) : null),
    createElement('div', { className: configClass('imqb-cfg-control') }, children));
}
