import { createElement, type ComponentType } from 'react';
import { block } from '~/builder/node';

/**
 * Escape hatch untuk UI unik. Komponennya ditulis di `ui/` layer terkait.
 * @example UI.Custom(MyWidget, { label: 'Preview' })
 */
export function Custom<P extends object>(component: ComponentType<P>, props: P) {
  return block(() => createElement(component, props));
}
