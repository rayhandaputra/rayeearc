import * as Feature from '~/components/features/auth';
import type { AuthInitialPayload } from '~/components/features/auth/types';

export const AuthShowcaseSection = (initial: AuthInitialPayload) =>
  Feature.AuthShowcaseBlock({ showcase: initial.showcase });

export const AuthFormSection = (initial: AuthInitialPayload) =>
  Feature.AuthFormBlock({
    config: initial.config,
    showcase: initial.showcase,
  });
