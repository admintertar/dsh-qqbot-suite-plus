/**
 * Test stand-ins for the host UI primitives external, which DSH injects through
 * ModuleLoader at runtime. The Menu stand-in retains its anchor and props so
 * settings interaction tests can drive the same selection callback.
 */
import { createElement, type ReactElement, type ReactNode } from 'react';

type StubComponent = (props?: Record<string, unknown>) => ReactElement | null;
const stub = (): StubComponent => () => null;

export const Button = stub();
export const Input = stub();
export const Modal = stub();
export const Switch = stub();
export const SegmentedControl = stub();
export const SegmentedTabs = stub();
export const DisclosureRow = stub();
export const IconCheckOutlineRegular = stub();
export const IconChevronDownOutlineRegular = stub();
export const IconCopyOutlineRegular = stub();
export const IconDownloadOutlineRegular = stub();
export const IconPlusOutlineRegular = stub();

export function Menu(props: Record<string, unknown> & { anchor?: ReactNode }): ReactElement {
  return createElement('div', { ...props, 'data-ui-menu-stub': true }, props.anchor);
}
