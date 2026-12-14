import { useLoaderData } from 'react-router';
import type { Block } from './node';

export function createPage<T extends { permissions: string[] }>(view: (data: T) => Block) {
  return function ModulePage() {
    const data = useLoaderData() as T;
    return view(data).build((p) => data.permissions.includes(p));
  };
}
