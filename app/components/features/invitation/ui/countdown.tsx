import { useEffect, useState } from 'react';
import { Reveal } from './reveal';

type CountdownViewProps = {
  targetDate: string;
  label?: string;
};

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const ZERO: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

function computeTimeLeft(targetIso: string): TimeLeft {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) return ZERO;
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export function CountdownView({ targetDate, label = 'Menuju Hari Bahagia' }: CountdownViewProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(ZERO);

  useEffect(() => {
    setTimeLeft(computeTimeLeft(targetDate));
    const timer = setInterval(() => {
      setTimeLeft(computeTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const units = [
    { key: 'Hari', value: pad2(timeLeft.days) },
    { key: 'Jam', value: pad2(timeLeft.hours) },
    { key: 'Menit', value: pad2(timeLeft.minutes) },
    { key: 'Detik', value: pad2(timeLeft.seconds) },
  ];

  return (
    <section className="border-t border-[var(--inv-border)] px-6 py-8 text-center">
      <Reveal variant="fade-up" className="space-y-4">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
          {label}
        </p>
        <div className="grid grid-cols-4 gap-2">
          {units.map((u) => (
            <div
              key={u.key}
              className="rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] px-2 py-3"
            >
              <p className="font-[var(--inv-font-display)] text-2xl font-semibold tabular-nums text-[var(--inv-ink)]">
                {u.value}
              </p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--inv-muted)]">
                {u.key}
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
