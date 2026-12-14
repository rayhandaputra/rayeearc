import { createElement, type ComponentType } from 'react';
import { block } from '~/builder/node';

/** Jalan keluar untuk UI unik. Komponennya ditulis di builder/ui. */
export function Custom<P extends object>(component: ComponentType<P>, props: P) {
  return block(() => createElement(component, props));
}
