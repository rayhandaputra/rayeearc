import * as Feature from '~/components/features/landing';
import type { LandingInitialPayload } from '~/components/features/landing/types';

export const LandingNavbar = (initial: LandingInitialPayload) =>
  Feature.LandingNavbarBlock({ config: initial.config, navItems: initial.navItems });

export const LandingHero = (initial: LandingInitialPayload) =>
  Feature.LandingHeroBlock({ slides: initial.heroSlides });

export const LandingCategories = (initial: LandingInitialPayload) =>
  Feature.LandingCategoriesBlock({
    title: initial.categoriesTitle,
    subtitle: initial.categoriesSubtitle,
    categories: initial.categories,
  });

export const LandingAbout = (initial: LandingInitialPayload) =>
  Feature.LandingAboutBlock({ about: initial.about });

export const LandingSteps = (initial: LandingInitialPayload) =>
  Feature.LandingStepsBlock({
    eyebrow: initial.stepsEyebrow,
    title: initial.stepsTitle,
    steps: initial.steps,
  });

export const LandingFooter = (initial: LandingInitialPayload) =>
  Feature.LandingFooterBlock({
    config: initial.config,
    footerLinks: initial.footerLinks,
  });
