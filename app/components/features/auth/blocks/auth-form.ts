import { createElement } from 'react';
import { block } from '~/builder/node';
import { AuthForm } from '../ui/auth-form';
import type { AuthConfig, AuthPortalShowcase } from '../types';

export function AuthFormBlock(props: {
  config: AuthConfig;
  showcase: AuthPortalShowcase;
}) {
  return block(() => createElement(AuthForm, props));
}
