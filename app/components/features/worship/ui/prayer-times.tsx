import { Check } from 'lucide-react';
import type { PrayerTime } from '../types';

type PrayerTimesProps = {
  title: string;
  note: string;
  times: PrayerTime[];
};

const STATE_LINE: Record<PrayerTime['state'], { text: string; class: string }> = {
  done: { text: '✓ selesai', class: 'text-emerald-400' },
  now: { text: '• sekarang', class: 'text-cyan-300' },
  next: { text: '○ berikutnya', class: 'text-violet-300' },
  todo: { text: '○ belum', class: 'text-slate-500' },
};

export function PrayerTimes({ title, note, times }: PrayerTimesProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <p className="text-[9px] text-slate-500">{note}</p>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {times.map((prayer) => {
          const state = STATE_LINE[prayer.state];
          return (
            <div
              key={prayer.name}
              className={
                prayer.state === 'next'
                  ? 'rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-3 backdrop-blur-md'
                  : 'rounded-xl border border-line/15 bg-neutral/[0.04] p-3 backdrop-blur-md'
              }
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={
                    prayer.state === 'done'
                      ? 'flex h-3 w-3 shrink-0 items-center justify-center rounded-[3px] border border-cyan-400/60 bg-cyan-500/30 text-cyan-300'
                      : 'flex h-3 w-3 shrink-0 items-center justify-center rounded-[3px] border border-line/25'
                  }
                >
                  {prayer.state === 'done' ? <Check className="h-2 w-2" /> : null}
                </span>
                <span className="truncate text-[11px] font-medium text-slate-200">{prayer.name}</span>
              </div>

              <p className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {prayer.time}
              </p>
              <p className={`mt-0.5 text-[9px] ${state.class}`}>{state.text}</p>

              <div className="mt-2 h-0.5 rounded-full bg-neutral/10">
                <div
                  className={
                    prayer.state === 'done'
                      ? 'h-full rounded-full bg-cyan-400'
                      : prayer.state === 'now'
                        ? 'h-full rounded-full bg-cyan-400/50'
                        : 'h-full rounded-full bg-transparent'
                  }
                  style={{ width: prayer.state === 'now' ? '50%' : prayer.state === 'done' ? '100%' : '0%' }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
