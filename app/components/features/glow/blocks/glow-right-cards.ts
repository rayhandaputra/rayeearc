import { createElement } from 'react';
import { block } from '~/builder/node';
import {
  GlowHabitsView,
  GlowRemindersView,
  GlowUpcomingView,
} from '../ui/glow-right-cards';

export function GlowUpcoming() {
  return block(() => createElement(GlowUpcomingView));
}

export function GlowReminders() {
  return block(() => createElement(GlowRemindersView));
}

export function GlowHabits() {
  return block(() => createElement(GlowHabitsView));
}
