import { createElement } from 'react';
import { TradingToolbar as View } from '../ui/trading-toolbar';
import { block } from '~/builder/node';

/** @example UI.TradingToolbar('Pekan 48 · 30 Nov–6 Des', 'Watchlist utama', 'Sesi: semua').modes(MODES).backTo('/') */
export function TradingToolbar(week: string, watchlist: string, session: string) {
  let modes: string[] = [];
  let backTo: string | undefined;
  const self = Object.assign(
    block(() => createElement(View, { week, watchlist, session, modes, backTo })),
    {
      modes(v: string[]) {
        modes = v;
        return self;
      },
      backTo(v: string) {
        backTo = v;
        return self;
      },
    },
  );
  return self;
}
