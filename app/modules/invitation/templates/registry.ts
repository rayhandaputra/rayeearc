import type { TemplateView, ThemeTokens } from '../constant';
import { FLORAL_CLASSIC_THEME, FloralClassic } from './floral-classic';
import { MODERN_MINIMAL_THEME, ModernMinimal } from './modern-minimal';
import { ROYAL_CHAMPAGNE_THEME, RoyalChampagne } from './royal-champagne';

export interface TemplateRegistryEntry {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  tags: string[];
  theme: Partial<ThemeTokens>;
  view: TemplateView;
}

export const TEMPLATE_REGISTRY: Record<string, TemplateRegistryEntry> = {
  'floral-classic': {
    id: 'floral-classic',
    name: 'Floral Classic',
    description:
      'Nuansa hangat ivory & terracotta dengan sampul amplop elegan dan tipografi klasik.',
    thumbnail:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=640&q=80',
    tags: ['Klasik', 'Hangat', 'Amplop'],
    theme: FLORAL_CLASSIC_THEME,
    view: FloralClassic,
  },
  'modern-minimal': {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    description:
      'Gaya editorial monokrom bersih dengan layout mempelai 2 kolom dan timeline acara.',
    thumbnail:
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=640&q=80',
    tags: ['Minimalis', 'Editorial', 'Monokrom'],
    theme: MODERN_MINIMAL_THEME,
    view: ModernMinimal,
  },
  'royal-champagne': {
    id: 'royal-champagne',
    name: 'Royal Champagne',
    description:
      'Nuansa champagne & gold kaligrafi dengan ornamen floral sudut, wave divider, denah peta, kartu rekening, & bottom nav.',
    thumbnail: '/images/invitations/royal-champagne-thumb.jpg',
    tags: ['Klasik', 'Champagne', 'Ornamen'],
    theme: ROYAL_CHAMPAGNE_THEME,
    view: RoyalChampagne,
  },
};

export function getTemplateEntry(templateId: string): TemplateRegistryEntry {
  return TEMPLATE_REGISTRY[templateId] ?? TEMPLATE_REGISTRY['floral-classic'];
}
