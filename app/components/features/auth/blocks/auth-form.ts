import { createElement } from 'react';
import { block } from '~/builder/node';
import { AuthForm } from '../ui/auth-form';
import type { AuthConfig } from '../types';

export function AuthFormBlock(props: { config: AuthConfig }) {
  return block(() => createElement(AuthForm, props));
}
