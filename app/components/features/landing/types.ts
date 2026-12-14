export interface LandingNavItem {
  label: string;
  href: string;
  active?: boolean;
  hasDropdown?: boolean;
  children?: Array<{ label: string; href: string }>;
}

export interface LandingHeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  highlightSubtitle: string;
  description: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
  microCaption: string;
  stickerTop: string;
  stickerBottom: string;
  lanyardImage: string;
  cardImage: string;
}

export interface LandingCategory {
  id: string;
  title: string;
  image: string;
  href: string;
}

export interface LandingAboutContent {
  eyebrow: string;
  title: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  image: string;
}

export interface LandingStep {
  number: string;
  title: string;
  description: string;
  tone: 'blue' | 'purple' | 'gold';
  icon: 'upload' | 'check' | 'box';
}

export interface LandingFooterLink {
  label: string;
  href: string;
}

export interface LandingConfig {
  siteName: string;
  loginText: string;
  loginHref: string;
  copyright: string;
}

export interface LandingInitialPayload {
  config: LandingConfig;
  navItems: LandingNavItem[];
  heroSlides: LandingHeroSlide[];
  categoriesTitle: string;
  categoriesSubtitle: string;
  categories: LandingCategory[];
  about: LandingAboutContent;
  stepsEyebrow: string;
  stepsTitle: string;
  steps: LandingStep[];
  footerLinks: LandingFooterLink[];
}
