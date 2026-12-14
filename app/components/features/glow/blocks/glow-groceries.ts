import { createElement } from 'react';
import { block } from '~/builder/node';
import {
  GlowGroceriesBoard as BoardView,
  GlowGroceriesView,
  GlowWeeklyMeals as MealsView,
} from '../ui/glow-groceries';

export function GlowGroceries() {
  return block(() => createElement(GlowGroceriesView));
}

export function GlowGroceriesBoard() {
  return block(() => createElement(BoardView));
}

export function GlowWeeklyMeals() {
  return block(() => createElement(MealsView));
}
