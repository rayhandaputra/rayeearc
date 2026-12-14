import { useState } from 'react';
import { BellOff, BellRing, ChevronUp, Clock, Search } from 'lucide-react';
import type { ReminderGroup } from '../types';

type ReminderFeedProps = {
  title: string;
  groups: ReminderGroup[];
  searchPlaceholder?: string;
};

export function ReminderFeed({
  title,
  groups,
  searchPlaceholder = 'Cari reminder / tool...',
}: ReminderFeedProps) {
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [mutedIds, setMutedIds] = useState<Record<string, boolean>>({});

  const togglePush = (id: string, defaultPush: boolean) => {
    setMutedIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? !defaultPush),
    }));
  };

  const q = query.trim().toLowerCase();
  const filteredGroups = groups
    .map((group) => ({
      ...group,
      items: q
        ? group.items.filter(
            (item) =>
              item.title.toLowerCase().includes(q) ||
              item.tool.toLowerCase().includes(q) ||
              item.hour.includes(q),
          )
        : group.items,
    }))
    .filter((group) => group.items.length > 0);

  const activePushCount = groups.reduce(
    (acc, g) =>
      acc +
      g.items.filter((item) => {
        const isMuted = mutedIds[item.id] ?? !item.push;
        return !isMuted;
      }).length,
    0,
  );

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] backdrop-blur-md shadow-[0_12px_40px_var(--pal-shadow)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/10 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-100 hover:text-slate-100"
        >
          <ChevronUp
            className={`h-3.5 w-3.5 text-slate-400 transition-transform ${collapsed ? 'rotate-180' : ''}`}
          />
          <span>{title}</span>
          <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-cyan-300 border border-cyan-400/30">
            {activePushCount} push
          </span>
        </button>

        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-40 sm:w-48 rounded-full border border-line/15 bg-well/35 py-1 pl-3 pr-7 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
          />
          <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      {!collapsed && (
        <div className="scroll-hud max-h-64 overflow-y-auto divide-y divide-line/10">
          {filteredGroups.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-500">
              Tidak ada reminder atau notifikasi.
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.day} className="py-1.5">
                <div className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-neutral/[0.02]">
                  {group.day}
                </div>
                <ul className="divide-y divide-line/[0.05]">
                  {group.items.map((item) => {
                    const isMuted = mutedIds[item.id] ?? !item.push;
                    return (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-4 py-2 text-xs hover:bg-neutral/[0.04] transition-colors"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex items-center gap-1 font-mono text-[11px] text-cyan-300 shrink-0 tabular-nums">
                            <Clock className="h-3 w-3 text-slate-500" />
                            {item.hour}
                          </span>
                          <span className="rounded bg-neutral/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-200 shrink-0">
                            {item.tool}
                          </span>
                          <span className="truncate text-slate-300">{item.title}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => togglePush(item.id, item.push)}
                          title={isMuted ? 'Push notif nonaktif' : 'Push notif aktif'}
                          className={`shrink-0 rounded-md p-1 transition-colors ${
                            isMuted
                              ? 'text-slate-500 hover:bg-neutral/10 hover:text-slate-300'
                              : item.kind === 'reminder'
                                ? 'text-amber-300 bg-amber-500/15 hover:bg-amber-500/25'
                                : 'text-cyan-300 bg-cyan-500/15 hover:bg-cyan-500/25'
                          }`}
                        >
                          {isMuted ? (
                            <BellOff className="h-3.5 w-3.5" />
                          ) : (
                            <BellRing className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
