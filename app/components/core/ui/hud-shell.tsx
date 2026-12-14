import type { ReactNode } from 'react';
import { SideNav } from './side-nav';

type HudShellProps = {
  main?: ReactNode[];
  rail?: ReactNode[];
  stageScroll?: boolean;
};

export function HudShell({ main = [], rail = [], stageScroll = false }: HudShellProps) {
  return (
    <div className="min-h-screen bg-surface text-foreground">
      <SideNav />

      <div className="relative overflow-x-hidden lg:h-[calc(100dvh-var(--nav-h))] lg:min-h-0 lg:overflow-hidden">
        {/* Atmospheric background glow & subtle HUD grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 36% 52%, rgba(56, 189, 248, 0.14), rgba(236, 72, 153, 0.08) 28%, transparent 58%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 72px 72px, 72px 72px',
          }}
        />

        <div className="relative mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:h-full lg:min-h-0 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_430px]">
          {/* Main Stage */}
          <section
            className={`scroll-hud relative flex flex-col justify-between gap-6 p-5 sm:p-7 lg:p-8 ${
              stageScroll ? 'lg:overflow-y-auto' : 'lg:overflow-hidden'
            }`}
          >
            {main}
          </section>

          {/* Right Telemetry Rail */}
          <aside className="scroll-hud relative flex flex-col justify-between gap-5 border-t border-line/10 bg-well/25 p-5 backdrop-blur-sm sm:p-6 lg:max-h-full lg:overflow-y-auto lg:border-t-0 lg:border-l lg:border-line/10">
            {/* Glowing divider accents on desktop */}
            <span
              aria-hidden="true"
              className="hidden lg:block absolute -left-[3px] top-1/4 h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_var(--pal-cyan-400)]"
            />
            <span
              aria-hidden="true"
              className="hidden lg:block absolute -left-[3px] top-2/3 h-1.5 w-1.5 rounded-full bg-pink-400 shadow-[0_0_10px_var(--pal-pink-400)]"
            />
            {rail}
          </aside>
        </div>
      </div>
    </div>
  );
}
