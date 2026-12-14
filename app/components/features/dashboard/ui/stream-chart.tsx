import { Activity } from 'lucide-react';
import type { MilestonePoint } from '../types';

type StreamChartProps = {
  title: string;
  points: MilestonePoint[];
};

export function StreamChart({ title, points }: StreamChartProps) {
  const maxVal = Math.max(...points.map((p) => p.value), 1);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <Activity className="h-4 w-4 text-pink-400" />
        <span>{title}</span>
      </div>

      <div className="relative h-44 w-full overflow-hidden rounded-xl border border-line/10 bg-neutral/[0.02] p-3">
        <svg viewBox="0 0 360 140" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="streamFill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="streamLower" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
              <stop offset="55%" stopColor="#6366f1" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Center baseline */}
          <line x1="0" y1="92" x2="360" y2="92" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

          {/* Upper smooth stream */}
          <path
            d="M 0 92 C 50 92, 70 62, 110 62 C 150 62, 165 44, 210 44 C 255 44, 280 24, 360 22 L 360 92 Z"
            fill="url(#streamFill)"
          />
          {/* Lower mirror stream */}
          <path
            d="M 0 92 C 60 92, 85 112, 130 112 C 180 112, 220 124, 360 126 L 360 92 Z"
            fill="url(#streamLower)"
          />

          {/* Milestone pins */}
          {points.map((pt, idx) => {
            const x = 95 + idx * 80;
            const ratio = pt.value / maxVal;
            const y = 85 - ratio * 55;
            return (
              <g key={pt.label}>
                <line
                  x1={x}
                  y1={y}
                  x2={x}
                  y2={125}
                  stroke="rgba(255,255,255,0.25)"
                  strokeDasharray="2 3"
                />
                <circle cx={x} cy={y} r="3" fill="#ffffff" />
                <rect
                  x={x - 18}
                  y={y - 24}
                  width="36"
                  height="18"
                  rx="9"
                  fill="rgba(15, 23, 42, 0.85)"
                  stroke="rgba(255,255,255,0.25)"
                />
                <text
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
