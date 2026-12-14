import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

function ZenStoneCairnIllustration() {
  return (
    <svg
      viewBox="0 0 180 150"
      className="h-28 w-36 select-none sm:h-32 sm:w-44"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="stoneShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(40,28,29,0.18)" />
          <stop offset="100%" stopColor="rgba(40,28,29,0)" />
        </radialGradient>
        <linearGradient id="stoneBottom" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#657b5b" />
          <stop offset="55%" stopColor="#4f6346" />
          <stop offset="100%" stopColor="#3c4c35" />
        </linearGradient>
        <linearGradient id="stoneRose" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d49598" />
          <stop offset="55%" stopColor="#bd7478" />
          <stop offset="100%" stopColor="#9c5a5e" />
        </linearGradient>
        <linearGradient id="stoneOchre" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e1a862" />
          <stop offset="55%" stopColor="#cb8940" />
          <stop offset="100%" stopColor="#a76c2b" />
        </linearGradient>
        <linearGradient id="stoneTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ece3da" />
          <stop offset="60%" stopColor="#d6c8bc" />
          <stop offset="100%" stopColor="#b8a89c" />
        </linearGradient>
      </defs>

      <ellipse cx="90" cy="134" rx="58" ry="9" fill="url(#stoneShadow)" />
      <rect x="38" y="96" width="104" height="34" rx="17" fill="url(#stoneBottom)" />
      <ellipse cx="78" cy="103" rx="28" ry="5" fill="rgba(255,255,255,0.16)" />
      <rect x="49" y="68" width="82" height="30" rx="15" fill="url(#stoneRose)" />
      <ellipse cx="80" cy="74" rx="22" ry="4.5" fill="rgba(255,255,255,0.2)" />
      <rect x="61" y="42" width="58" height="28" rx="14" fill="url(#stoneOchre)" />
      <ellipse cx="82" cy="48" rx="15" ry="3.8" fill="rgba(255,255,255,0.22)" />
      <rect x="73" y="21" width="34" height="22" rx="11" fill="url(#stoneTop)" />
      <ellipse cx="85" cy="26" rx="9" ry="3" fill="rgba(255,255,255,0.35)" />
    </svg>
  );
}

export function GlowHeroView() {
  const { state } = useGlowStore();
  const { t, weekdayName, formatDate } = useGlowI18n();

  const trackersDone =
    state.trackers.filter((t) => t.done).length +
    state.habits.filter((h) => h.done).length;
  const trackersTotal = state.trackers.length + state.habits.length;

  const workDone = state.workTasks.filter((w) => w.done).length;
  const workTotal = state.workTasks.length;

  const wellnessDone =
    state.fitnessItems.filter((f) => f.done).length +
    state.selfCareItems.reduce((sum, s) => sum + s.doneCount, 0);
  const wellnessTotal =
    state.fitnessItems.length +
    state.selfCareItems.reduce((sum, s) => sum + s.totalCount, 0);

  const scheduleDone = state.schedule.filter((s) => s.done).length;
  const scheduleTotal = state.schedule.length;

  const doneCount = trackersDone + workDone + wellnessDone + scheduleDone;
  const totalCount = trackersTotal + workTotal + wellnessTotal + scheduleTotal;
  const percentage = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const notDoneCount = Math.max(0, totalCount - doneCount);

  const activeDay =
    state.weekDays.find((d) => d.id === state.selectedDayId) ?? state.weekDays[5];

  const breakdown = [
    { label: t('hero.trackers'), done: trackersDone, total: trackersTotal, dotColor: '#6d836b' },
    { label: t('hero.work'), done: workDone, total: workTotal, dotColor: '#d97736' },
    { label: t('hero.wellness'), done: wellnessDone, total: wellnessTotal, dotColor: '#c9888f' },
    { label: t('hero.schedule'), done: scheduleDone, total: scheduleTotal, dotColor: '#281c1d' },
  ];

  return (
    <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] px-6 py-6 shadow-[0_2px_12px_rgba(40,28,29,0.03)] sm:px-8 sm:py-7">
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-semibold tracking-tight text-[#2b1e20] sm:text-[34px]">
            {weekdayName(activeDay?.dayName ?? 'Saturday')}
          </h1>
          <p className="mt-1 text-[13px] font-medium text-[#8b817c]">
            {activeDay?.subtitle ??
              `${formatDate(new Date(), { month: 'short', day: 'numeric' })} · ${t('hero.homeDay')}`}
          </p>
        </div>

        <div className="flex justify-center">
          <ZenStoneCairnIllustration />
        </div>

        <div className="mx-auto w-full max-w-[260px] md:ml-auto md:mr-0">
          <div className="text-[44px] leading-none font-bold tracking-tight text-[#2b1e20] tabular-nums">
            {percentage}%
          </div>
          <p className="mt-1.5 text-[12px] font-medium text-[#8b817c]">
            {t('hero.progress', { done: doneCount, total: totalCount, left: notDoneCount })}
          </p>

          <ul className="mt-3.5 space-y-1.5">
            {breakdown.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between text-[12.5px] font-medium text-[#4e4441]"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.dotColor }}
                  />
                  <span>{item.label}</span>
                </span>
                <span className="tabular-nums text-[#6d635f]">
                  {item.done}/{item.total}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
