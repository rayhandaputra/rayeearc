import { createElement } from 'react';
import { block, type Block } from '~/builder/node';
import {
  GlowCalendarGrid as GridView,
  GlowCalendarHighlights as HighlightsView,
  GlowCalendarPage as PageView,
  GlowCalendarView,
} from '../ui/glow-calendar';

export function GlowCalendar() {
  return block(() => createElement(GlowCalendarView));
}

export function GlowCalendarPage() {
  let body: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(PageView, {
        body: body.map((b) => b.build(can)),
      }),
    ),
    {
      body(...v: Block[]) {
        body = v;
        return self;
      },
    },
  );
  return self;
}

export function GlowCalendarGrid() {
  return block(() => createElement(GridView));
}

export function GlowCalendarHighlights() {
  return block(() => createElement(HighlightsView));
}
