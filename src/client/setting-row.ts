import { createElement, type ReactNode } from 'react';

/** Shared geometry for the settings tabs, matching DSH General settings. */
export function SettingRow({ label, help, htmlFor, children }: {
  label: string; help?: ReactNode; htmlFor?: string; children?: ReactNode;
}): ReactNode {
  return createElement('div', { className: 'imqb-cfg-field' },
    createElement('div', { className: 'imqb-cfg-caption' },
      htmlFor ? createElement('label', { className: 'imqb-cfg-label', htmlFor }, label)
        : createElement('span', { className: 'imqb-cfg-label' }, label),
      help ? createElement('p', { className: 'imqb-cfg-hint' }, help) : null),
    createElement('div', { className: 'imqb-cfg-control' }, children));
}
