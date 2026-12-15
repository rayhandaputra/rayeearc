import { useAuthForm } from '../hooks/use-auth-form';
import type { AuthConfig, AuthPortalShowcase } from '../types';
import { AuthDesktopForm } from './auth-desktop-form';
import { AuthMobileSheet } from './auth-mobile-sheet';

interface AuthFormProps {
  config: AuthConfig;
  showcase: AuthPortalShowcase;
}

export function AuthForm({ config, showcase }: AuthFormProps) {
  const auth = useAuthForm(config);

  return (
    <>
      <AuthMobileSheet config={config} showcase={showcase} auth={auth} />
      <AuthDesktopForm config={config} auth={auth} />
    </>
  );
}
