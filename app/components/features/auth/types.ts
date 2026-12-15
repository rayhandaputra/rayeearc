export type AuthMode = 'signin' | 'forgot' | 'magic';
export type AuthQuickProvider = 'Google' | 'Apple' | 'Facebook';

export interface AuthPortalShowcase {
  brandName: string;
  brandLabel: string;
  headlineLines: string[];
  description: string;
  closingNote: string;
  mobileTitle: string;
  mobileSubtitle: string;
  skipText: string;
  skipHref: string;
}

export interface AuthConfig {
  siteName: string;
  backLinkText: string;
  backLinkHref: string;
  heading: string;
  subheading: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  forgotPasswordText: string;
  rememberText: string;
  submitText: string;
  magicLinkText: string;
  socialDividerText: string;
  googleText: string;
  appleText: string;
  facebookText: string;
  registerPrompt: string;
  registerLinkText: string;
  registerHref: string;
  redirectAfterLogin: string;
}

export interface AuthInitialPayload {
  config: AuthConfig;
  showcase: AuthPortalShowcase;
}
