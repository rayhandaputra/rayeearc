import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

function DayProgressRing({
  dayNum,
  progress,
  active,
}: {
  dayNum: number;
  progress: number;
  active: boolean;
}) {
  const size = 34;
  const strokeWidth = 2.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex h-[34px] w-[34px] items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={active ? 'rgba(255,255,255,0.22)' : 'rgba(130,118,112,0.22)'}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={active ? '#fffcfa' : '#6c625f'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span
        className={`absolute text-[12px] font-semibold tabular-nums ${
          active ? 'text-[#fffcfa]' : 'text-[#2b1e20]'
        }`}
      >
        {dayNum}
      </span>
    </div>
  );
}

export function GlowWeekStripView() {
  const { state, setSelectedDay } = useGlowStore();
  const { t, formatDate } = useGlowI18n();
  const start = new Date();
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const rangeLabel = `${formatDate(start, { month: 'short', day: 'numeric' })} – ${formatDate(end, { month: 'short', day: 'numeric' })}`;
  const days = state.weekDays.map((day, index) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    return { ...day, dayNum: d.getDate() };
  });

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#f7f4f1] px-2 py-1 shadow-[0_1px_4px_rgba(40,28,29,0.03)]">
          <button
            type="button"
            aria-label={t('common.previousWeek')}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#7b706b] transition-colors hover:bg-[#ece6e0] hover:text-[#2b1e20]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="px-2 text-[12px] font-medium text-[#3b302d]">
            {rangeLabel}
          </span>
          <button
            type="button"
            aria-label={t('common.nextWeek')}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#7b706b] transition-colors hover:bg-[#ece6e0] hover:text-[#2b1e20]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSelectedDay('sat')}
          className="rounded-full border border-[#e3dcd5] bg-[#f7f4f1] px-3.5 py-1.5 text-[12px] font-medium text-[#3b302d] shadow-[0_1px_4px_rgba(40,28,29,0.03)] transition-colors hover:bg-[#efeae4]"
        >
          Today
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2.5">
        {days.map((day) => {
          const active = day.id === state.selectedDayId;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setSelectedDay(day.id)}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-[18px] border py-3 transition-all ${
                active
                  ? 'border-[#281c1d] bg-[#281c1d] text-[#fffcfa] shadow-[0_6px_16px_rgba(40,28,29,0.16)]'
                  : 'border-[#e5ded6] bg-[#f7f4f1] text-[#6c625f] hover:border-[#d7cec5] hover:bg-[#faf8f5]'
              }`}
            >
              <span
                className={`text-[11.5px] font-medium ${
                  active ? 'text-[#e8e0da]' : 'text-[#8b817c]'
                }`}
              >
                {day.dayShort}
              </span>
              <DayProgressRing
                dayNum={day.dayNum}
                progress={day.progress}
                active={active}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
