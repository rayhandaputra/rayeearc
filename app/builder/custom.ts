import { createElement, type ComponentType } from "react";
import { block } from "./node";

export function Custom<P extends object>(component: ComponentType<P>, props: P) {
  return block(() => createElement(component, props));
}