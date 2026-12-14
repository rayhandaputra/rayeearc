import type { ReactElement } from 'react';

export type Can = (permission: string) => boolean;

export interface Block {
  can(permission: string): this;
  build(can: Can): ReactElement | null;
}

export function block(render: (can: Can) => ReactElement): Block {
  let permission: string | undefined;
  return {
    can(p) {
      permission = p;
      return this;
    },
    build: (can) => (permission && !can(permission) ? null : render(can)),
  };
}
