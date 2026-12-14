import { createPage } from '~/builder/page';
import * as UI from '~/components/features/landing';
import type { LandingData } from '~/modules/landing/constant';
import {
  LandingNavbar,
  LandingHero,
  LandingCategories,
  LandingAbout,
  LandingSteps,
  LandingFooter,
} from '~/modules/landing/sections';

export { loader } from '~/modules/landing/server';

export default createPage<LandingData>((data) =>
  UI.LandingPage(data.initial).body(
    LandingNavbar(data.initial),
    LandingHero(data.initial),
    LandingCategories(data.initial),
    LandingAbout(data.initial),
    LandingSteps(data.initial),
    LandingFooter(data.initial),
  ),
);
