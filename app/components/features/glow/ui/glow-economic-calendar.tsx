import { useRef, useEffect, memo } from "react";

interface EconomicCalendarWidgetProps {
  className?: string;
}

const CALENDAR_IMPORTANCE_HIGH = 8; // bitmask High
const CALENDAR_CURRENCIES_USD_ONLY = 1; // bitmask USD saja
const CALENDAR_FILTER_PARAMS = `mode=2&importance=${CALENDAR_IMPORTANCE_HIGH}&currencies=${CALENDAR_CURRENCIES_USD_ONLY}&fw=react`;
const CALENDAR_IFRAME_SRC = `https://www.tradays.com/en/economic-calendar/widget?${CALENDAR_FILTER_PARAMS}`;

function EconomicCalendarWidget({ className }: EconomicCalendarWidgetProps) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;

    const iframe = document.createElement("iframe");
    iframe.src = CALENDAR_IFRAME_SRC;
    iframe.width = "100%";
    iframe.height = "100%";
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("allowtransparency", "true");
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("title", "Economic Calendar");
    iframe.style.border = "none";
    iframe.style.display = "block";

    container.current.appendChild(iframe);

    return () => {
      iframe.remove();
    };
  }, []);

  return (
    <div
      className={[
        "w-full flex flex-col overflow-hidden rounded-2xl border border-[var(--glow-border)] bg-[var(--glow-well)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Economic Calendar"
    >
      {/* Filter info bar — menunjukkan filter yang sudah otomatis diterapkan */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--glow-border)] bg-[var(--glow-surface)] px-3 py-2 shrink-0">
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--glow-border)] bg-[var(--glow-well)] px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-[var(--glow-text)]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
          HIGH ONLY
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--glow-border)] bg-[var(--glow-well)] px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-[var(--glow-text)]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
          USD ONLY
        </span>
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--glow-border)] bg-[var(--glow-well)] px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-[var(--glow-text-muted)]">
          AUTO-FILTERED
        </span>
      </div>  

      {/* Widget area dengan tinggi memadai agar daftar event tidak terhimpit */}
      <div ref={container} className="h-[460px] w-full overflow-hidden" />

      <div className="ecw-copyright border-t border-[var(--glow-border)] bg-[var(--glow-surface)] px-3 py-1.5 text-right shrink-0">
        <a
          href="https://www.metatrader.com/?utm_source=calendar.widget&utm_medium=link&utm_term=economic.calendar&utm_content=visit.mql5.calendar&utm_campaign=202.calendar.widget"
          rel="noopener nofollow"
          target="_blank"
          className="text-[10px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
        >
          MetaTrader World Markets
        </a>
      </div>
    </div>
  );
}

export default memo(EconomicCalendarWidget);