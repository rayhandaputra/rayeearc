import { createElement } from 'react';
import { block } from '~/builder/node';
import { LandingCategories } from '../ui/landing-categories';
import type { LandingCategory } from '../types';

export function LandingCategoriesBlock(props: {
  title: string;
  subtitle: string;
  categories: LandingCategory[];
}) {
  return block(() => createElement(LandingCategories, props));
}
