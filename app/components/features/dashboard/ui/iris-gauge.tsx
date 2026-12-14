import type { IrisSegment } from '../types';

type IrisGaugeProps = {
  value: string;
  subtitle: string;
  segments: IrisSegment[];
};

const TOTAL_BLADES = 42;

export function IrisGauge({ value, subtitle, segments }: IrisGaugeProps) {
  const totalPercent = segments.reduce((acc, s) => acc + s.percent, 0) || 100;

  // Map each blade index to a segment color proportionally
  const bladeColors: string[] = [];
  for (let i = 0; i < TOTAL_BLADES; i++) {
    const target = ((i + 0.5) / TOTAL_BLADES) * totalPercent;
    let sum = 0;
    let color = segments[0]?.color ?? '#38bdf8';
    for (const seg of segments) {
      sum += seg.percent;
      if (target <= sum) {
        color = seg.color;
        break;
      }
    }
    bladeColors.push(color);
  }

  const cx = 160;
  const cy = 160;
  const innerR = 72;
  const outerR = 142;

  return (
    <div className="flex flex-col items-center justify-center gap-8 py-2 sm:flex-row sm:gap-10">
      {/* Radial Spiral Iris SVG */}
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute h-64 w-64 rounded-full bg-gradient-to-tr from-orange-500/20 via-pink-500/15 to-cyan-400/20 blur-2xl"
        />
        <svg viewBox="0 0 320 320" className="relative h-64 w-64 sm:h-72 sm:w-72">
          <circle
            cx={cx}
            cy={cy}
            r={outerR + 6}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
          {bladeColors.map((color, idx) => {
            const a1 = ((idx / TOTAL_BLADES) * 360 - 90) * (Math.PI / 180);
            const a2 = (((idx + 0.56) / TOTAL_BLADES) * 360 - 90) * (Math.PI / 180);
            const twist = 0.24; // spiral twist angle in radians

            const x1 = cx + innerR * Math.cos(a1);
            const y1 = cy + innerR * Math.sin(a1);
            const x2 = cx + outerR * Math.cos(a1 + twist);
            const y2 = cy + outerR * Math.sin(a1 + twist);
            const x3 = cx + outerR * Math.cos(a2 + twist);
            const y3 = cy + outerR * Math.sin(a2 + twist);
            const x4 = cx + innerR * Math.cos(a2);
            const y4 = cy + innerR * Math.sin(a2);

            return (
              <path
                key={idx}
                d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} L ${x4.toFixed(1)} ${y4.toFixed(1)} Z`}
                fill={color}
                fillOpacity={0.92}
              />
            );
          })}
          <circle
            cx={cx}
            cy={cy}
            r={innerR - 4}
            fill="var(--pal-card)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.5"
          />
        </svg>

        {/* Center Metric */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
            {value}
          </span>
          <span className="mt-1 text-xs font-medium tracking-wide text-slate-400">
            {subtitle}
          </span>
        </div>
      </div>

      {/* Callout Legend */}
      <ul className="space-y-3 text-xs">
        {segments.map((seg) => (
          <li key={seg.label} className="flex items-center gap-3">
            <span className="h-px w-5 bg-neutral/25" />
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: seg.color, boxShadow: `0 0 8px ${seg.color}` }}
            />
            <span className="font-mono font-semibold text-slate-100 w-12 tabular-nums">
              {seg.percent}%
            </span>
            <span className="text-slate-400">{seg.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
