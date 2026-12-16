export type MegaMenuCategory = {
  title: string;
  badge?: string;
  items: {
    name: string;
    desc: string;
    href: string;
    tag?: string;
  }[];
};

export type SpineCampaign = {
  id: string;
  code: string;
  title: string;
  organizer: string;
  qtyLabel: string;
  category: string;
  accentVar: "brand" | "accent" | "ink";
};

export type MetricItem = {
  value: string;
  label: string;
  sublabel: string;
};

export type ProductCardItem = {
  id: string;
  badge: string;
  title: string;
  desc: string;
  specs: string[];
  ctaLabel: string;
  href: string;
  highlight?: boolean;
};

export type PortfolioReview = {
  id: string;
  eventTitle: string;
  category: string;
  itemsDelivered: string;
  quote: string;
  author: string;
  role: string;
};

export type QualityStep = {
  step: string;
  title: string;
  desc: string;
};

export type OrderTrack = {
  key: "self" | "express";
  tabLabel: string;
  badge: string;
  headline: string;
  steps: { num: string; title: string; detail: string }[];
  ctaLabel: string;
  href: string;
};

export type ArticleItem = {
  slug: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
};

export type DigitalServiceItem = {
  title: string;
  tag: string;
  desc: string;
  highlights: string[];
};
