import * as Core from "~/components/core";
import * as Landing from "~/components/features/landing-v2";
import {
  ARTICLES_DATA,
  DIGITAL_SERVICES,
  HERO_SPINE_CAMPAIGNS,
  MAIN_PRODUCTS,
  MEGA_MENU_CATEGORIES,
  METRICS_DATA,
  NAV_LINKS,
  ORDER_TRACKS,
  PORTFOLIO_REVIEWS,
  QUALITY_STEPS,
} from "./constant";

export const TopNavigation = () =>
  Core.Custom(Landing.NavbarMega, {
    categories: MEGA_MENU_CATEGORIES,
    navLinks: NAV_LINKS,
  });

export const HeroSection = () =>
  Core.Custom(Landing.HeroShowcase, {
    campaigns: HERO_SPINE_CAMPAIGNS,
  });

export const MetricsSection = () =>
  Core.Band("surface")
    .compact()
    .body(Core.Custom(Landing.MetricsStripView, { items: METRICS_DATA }));

export const ProductsSection = () =>
  Core.Band("base")
    .id("produk")
    .body(Core.Custom(Landing.ProductCatalogView, { products: MAIN_PRODUCTS }));

export const PortfolioSection = () =>
  Core.Band("surface")
    .id("portofolio")
    .body(Core.Custom(Landing.PortfolioReviewsView, { reviews: PORTFOLIO_REVIEWS }));

export const AboutSection = () =>
  Core.Band("base")
    .id("tentang-kami")
    .body(Core.Custom(Landing.AboutCompanyView, {}));

export const MachineCapabilitySection = () =>
  Core.Band("surface")
    .body(Core.Custom(Landing.ProductionMachineView, {}));

export const QualityStepsSection = () =>
  Core.Band("base")
    .body(Core.Custom(Landing.QualityStepsView, { steps: QUALITY_STEPS }));

export const OrderProcessSection = () =>
  Core.Band("surface")
    .id("cara-pesan")
    .body(Core.Custom(Landing.UrgencyOrderTabs, { tracks: ORDER_TRACKS }));

export const CtaPrimaryBannerSection = () =>
  Core.Band("navy")
    .compact()
    .body(Core.Custom(Landing.CtaBannerPrimaryView, {}));

export const TrustStatementSection = () =>
  Core.Band("base")
    .body(Core.Custom(Landing.TrustStatementBannerView, {}));

export const ArticlesSection = () =>
  Core.Band("surface")
    .id("artikel")
    .body(Core.Custom(Landing.ArticlesGridView, { articles: ARTICLES_DATA }));

export const CtaCorporateBannerSection = () =>
  Core.Band("navy")
    .compact()
    .body(Core.Custom(Landing.CtaBannerCorporateView, {}));

export const DigitalSolutionsSection = () =>
  Core.Band("base")
    .id("solusi-digital")
    .body(Core.Custom(Landing.DigitalExpansionView, { services: DIGITAL_SERVICES }));

export const InquirySection = () =>
  Core.Band("surface")
    .id("kontak")
    .body(Core.Custom(Landing.InquiryForm, {}));

export const CorporateFooter = () =>
  Core.Custom(Landing.CorporateFooterView, {});
