export interface AuthMilestone {
  label: string;
  status: 'done' | 'current' | 'pending';
}

export interface AuthPortalShowcase {
  badge: string;
  headlinePrefix: string;
  headlineHighlight: string;
  headlineSuffix: string;
  description: string;
  cardEyebrow: string;
  cardTitle: string;
  cardStage: string;
  progressLabel: string;
  progressPercent: number;
  milestones: AuthMilestone[];
  toastInitials: string;
  toastTitle: string;
  toastMeta: string;
  copyright: string;
  securityNote: string;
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
  forgotPasswordHref: string;
  rememberText: string;
  submitText: string;
  dividerText: string;
  magicLinkText: string;
  registerPrompt: string;
  registerLinkText: string;
  registerHref: string;
  redirectAfterLogin: string;
}

export interface AuthInitialPayload {
  config: AuthConfig;
  showcase: AuthPortalShowcase;
}
