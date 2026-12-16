import { createPage } from "~/builder/page";
import * as UI from "~/components/core";
import {
  TopNavigation,
  HeroSection,
  MetricsSection,
  ProductsSection,
  PortfolioSection,
  AboutSection,
  MachineCapabilitySection,
  QualityStepsSection,
  OrderProcessSection,
  CtaPrimaryBannerSection,
  TrustStatementSection,
  ArticlesSection,
  CtaCorporateBannerSection,
  DigitalSolutionsSection,
  InquirySection,
  CorporateFooter,
} from "~/modules/landing-v2/sections";

export default createPage(() =>
  UI.LandingPage()
    .header(TopNavigation())
    .body(
      HeroSection(),
      MetricsSection(),
      ProductsSection(),
      PortfolioSection(),
      AboutSection(),
      MachineCapabilitySection(),
      QualityStepsSection(),
      OrderProcessSection(),
      CtaPrimaryBannerSection(),
      TrustStatementSection(),
      ArticlesSection(),
      CtaCorporateBannerSection(),
      DigitalSolutionsSection(),
      InquirySection(),
    )
    .footer(CorporateFooter()),
);