import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowLeftRight, Sparkles } from 'lucide-react';
import { AiChatModal } from './ai-chat-modal';
import { ThemeToggle } from './theme-toggle';

type NavItem = {
  label: string;
  to: string;
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/classic' },
  { label: 'Work', to: '/work' },
  { label: 'Worship', to: '/worship' },
  { label: 'Finance', to: '/finance' },
  { label: 'Trading', to: '/trading' },
  { label: 'Orders', to: '/orders' },
];

const ITEM_IDLE =
  'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-slate-100';
const ITEM_ACTIVE =
  'shrink-0 rounded-full bg-chip px-4 py-1.5 text-sm font-medium text-on-ink shadow-[0_1px_2px_var(--pal-shadow)]';

export function SideNav() {
  const { pathname } = useLocation();
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setChatOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/5 bg-elevated/80 px-3 py-2.5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <nav
            aria-label="Navigasi utama"
            className="scroll-hud flex min-w-0 items-center gap-1 overflow-x-auto rounded-full border border-line/10 bg-neutral/[0.06] p-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={active ? ITEM_ACTIVE : ITEM_IDLE}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <ThemeToggle />

          <Link
            to="/glow"
            title="Switch ke New UI (Glow Routine Tracker)"
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-line/10 bg-neutral/[0.06] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Glow UI</span>
          </Link>

          <button
            type="button"
            title="AI chat (Ctrl+K)"
            aria-label="AI chat"
            onClick={() => setChatOpen((v) => !v)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line/10 bg-neutral/[0.06] text-cyan-300 transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
          >
            <Sparkles className="h-4 w-4" />
          </button>
        </div>
      </header>

      <AiChatModal open={chatOpen} onClose={() => setChatOpen(false)} />
    </>
  );
}
