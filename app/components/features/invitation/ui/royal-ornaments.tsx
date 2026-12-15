import { useState, type CSSProperties } from 'react';
import { CalendarHeart, Home, Images, MessageCircleHeart, Users } from 'lucide-react';
import { useInvitationRuntime } from './invitation-runtime';

export function RoyalWaveTop({ className = '' }: { className?: string }) {
  return (
    <img
      src="/images/invitations/royal/wave-top.svg"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none block h-9 w-full object-cover select-none ${className}`}
    />
  );
}

export function RoyalWaveBottom({ className = '' }: { className?: string }) {
  return (
    <img
      src="/images/invitations/royal/wave-bottom.svg"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none block h-9 w-full object-cover select-none ${className}`}
    />
  );
}

export function RoyalOrnamentDivider({ className = '' }: { className?: string }) {
  return (
    <img
      src="/images/invitations/royal/ornament-divider.svg"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none mx-auto block h-7 w-56 object-contain select-none ${className}`}
    />
  );
}

export function RoyalCornerFlourish({
  position,
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const src =
    position === 'top-left' || position === 'bottom-right'
      ? '/images/invitations/royal/floral-corner-top-left.jpg'
      : '/images/invitations/royal/floral-corner-top-right.jpg';

  const posClass =
    position === 'top-left'
      ? 'top-0 left-0'
      : position === 'top-right'
        ? 'top-0 right-0'
        : position === 'bottom-left'
          ? 'bottom-0 left-0 -scale-100'
          : 'bottom-0 right-0 -scale-100';

  if (imgFailed) {
    return (
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className={`pointer-events-none absolute z-0 h-28 w-28 text-[var(--inv-accent)]/25 select-none ${posClass}`}
      >
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          d="M8,96 C12,48 44,16 96,10 M14,68 C26,40 46,24 72,18"
        />
        <circle cx="28" cy="30" r="5" fill="currentColor" />
        <circle cx="52" cy="18" r="3.5" fill="currentColor" />
        <circle cx="18" cy="54" r="3.5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setImgFailed(true)}
      className={`pointer-events-none absolute z-0 h-32 w-32 object-contain opacity-85 mix-blend-multiply select-none ${posClass}`}
    />
  );
}

const PETAL_SLOTS = [
  { left: '8%', dur: '13s', delay: '0s', size: 18 },
  { left: '22%', dur: '16s', delay: '2.5s', size: 14 },
  { left: '38%', dur: '14s', delay: '1.2s', size: 19 },
  { left: '54%', dur: '17s', delay: '4.1s', size: 15 },
  { left: '70%', dur: '15s', delay: '0.8s', size: 18 },
  { left: '86%', dur: '14.5s', delay: '3.2s', size: 15 },
];

export function RoyalPetalsOverlay() {
  const { opened } = useInvitationRuntime();
  if (!opened) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 overflow-hidden"
    >
      {PETAL_SLOTS.map((p, idx) => (
        <img
          key={idx}
          src="/images/invitations/royal/petal.svg"
          alt=""
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              '--petal-dur': p.dur,
              '--petal-delay': p.delay,
            } as CSSProperties
          }
          className="inv-petal absolute -top-6 select-none"
        />
      ))}
    </div>
  );
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Home', Icon: Home },
  { id: 'couple', label: 'Mempelai', Icon: Users },
  { id: 'event', label: 'Acara', Icon: CalendarHeart },
  { id: 'gallery', label: 'Galeri', Icon: Images },
  { id: 'wishes', label: 'Ucapan', Icon: MessageCircleHeart },
] as const;

export function RoyalBottomNav() {
  const { opened } = useInvitationRuntime();
  const [activeId, setActiveId] = useState<string>('hero');

  if (!opened) return null;

  const scrollToSection = (id: string) => {
    setActiveId(id);
    if (typeof document === 'undefined') return;
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Navigasi Undangan"
      className="fixed bottom-3 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-[404px] -translate-x-1/2 rounded-full border border-[var(--inv-border)] bg-[var(--inv-surface)]/95 px-2 py-1 shadow-lg backdrop-blur-md"
    >
      <div className="grid grid-cols-5 items-center gap-0.5">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(id)}
              className={`flex min-h-[44px] flex-col items-center justify-center rounded-full px-1 py-1 text-[10px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--inv-accent)] text-[var(--inv-on-accent)]'
                  : 'text-[var(--inv-muted)] hover:text-[var(--inv-ink)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="mt-0.5 leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
