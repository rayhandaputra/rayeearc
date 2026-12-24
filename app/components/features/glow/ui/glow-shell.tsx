import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { ArrowLeftRight, Moon, Sun } from 'lucide-react';
import type { GlowInitialPayload, GlowTabId } from '../types';
import { GlowProvider, useGlowStore } from './glow-context';
import { GlowNotebookView } from './glow-notebook';
import { useGlowI18n } from './glow-i18n';
import type { GlowKey } from '~/modules/glow/i18n';

const TAB_KEYS: Record<GlowTabId, GlowKey> = {
  today: 'nav.today',
  work: 'nav.work',
  calendar: 'nav.calendar',
  groceries: 'nav.groceries',
  'self-care': 'nav.selfCare',
  fitness: 'nav.fitness',
  notebook: 'nav.notebook',
  money: 'nav.money',
  user: 'nav.user',
  brain: 'nav.brain',
};

function StoneStackMiniIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <ellipse cx="12" cy="18.2" rx="7.5" ry="2.6" fill="#5e6b58" />
      <ellipse cx="12" cy="14" rx="5.8" ry="2.2" fill="#b86b68" />
      <ellipse cx="12" cy="10.2" rx="4.2" ry="1.8" fill="#d39655" />
      <ellipse cx="12" cy="6.9" rx="2.7" ry="1.4" fill="#cfc3b8" />
    </svg>
  );
}

function tabFromPathname(pathname: string): GlowTabId {
  const match = pathname.match(/^\/glow\/(.+)$/);
  return (match?.[1] as GlowTabId) ?? 'today';
}

function GlowShellInner() {
  const { state, toggleLocale, toggleDark } = useGlowStore();
  const { t } = useGlowI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = tabFromPathname(location.pathname);
  const bgClass = state.isDark
    ? 'bg-[#1c1918] text-[#f5f0eb]'
    : 'bg-[#e7e1da] text-[#2b1e20]';

  return (
    <div
      className={`min-h-screen pb-14 transition-colors duration-200 ${bgClass}`}
      style={{
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
      }}
    >
      <header className="w-full pt-3 pb-2">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto rounded-full border border-[#e3dcd5] bg-[#f7f4f1]/90 p-1.5 shadow-[0_2px_10px_rgba(40,28,29,0.04)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => navigate('/glow')}
              title={t('shell.appTitle')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#efeae4] transition-transform hover:scale-105"
            >
              <StoneStackMiniIcon />
            </button>

            <nav aria-label={t('shell.navLabel')} className="flex items-center gap-0.5">
              {state.tabs.map((tab) => {
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigate(tab.id === 'today' ? '/glow' : `/glow/${tab.id}`)}
                    aria-current={active ? 'page' : undefined}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                      active
                        ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_2px_6px_rgba(40,28,29,0.18)]'
                        : 'text-[#6c625f] hover:bg-[#ece6e0]/70 hover:text-[#281c1d]'
                    }`}
                  >
                    {TAB_KEYS[tab.id] ? t(TAB_KEYS[tab.id]) : tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={state.locale === 'EN' ? 'Ganti ke Indonesia' : 'Switch to English'}
              className="rounded-xl border border-[#e3dcd5] bg-[#f7f4f1] px-3 py-1.5 text-xs font-medium text-[#4a413e] shadow-[0_1px_3px_rgba(40,28,29,0.03)] transition-colors hover:bg-[#efeae4]"
            >
              {state.locale}
            </button>

            <button
              type="button"
              onClick={toggleDark}
              className="flex items-center gap-1.5 rounded-xl border border-[#e3dcd5] bg-[#f7f4f1] px-3 py-1.5 text-xs font-medium text-[#4a413e] shadow-[0_1px_3px_rgba(40,28,29,0.03)] transition-colors hover:bg-[#efeae4]"
            >
              {state.isDark ? (
                <Moon className="h-3.5 w-3.5 text-[#6c625f]" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-[#6c625f]" />
              )}
              <span>{state.isDark ? t('shell.dark') : t('shell.light')}</span>
            </button>

            <span className="hidden px-1.5 text-xs font-medium text-[#9b918c] sm:inline">
              {t('shell.synced')}
            </span>

            <Link
              to="/classic"
              title={t('shell.classicTitle')}
              className="flex items-center gap-1.5 rounded-xl border border-[#dfd7cf] bg-[#efeae4]/80 px-2.5 py-1.5 text-xs font-medium text-[#5c524e] transition-colors hover:bg-[#e5ded6] hover:text-[#281c1d]"
            >
              <ArrowLeftRight className="h-3 w-3" />
              <span>{t('shell.classicUi')}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-3 flex max-w-[1160px] flex-col gap-5 px-4 sm:px-6">
        {activeTab === 'notebook' ? <GlowNotebookView /> : <Outlet />}
      </main>
    </div>
  );
}

export function GlowShell({ initial }: { initial: GlowInitialPayload }) {
  return (
    <GlowProvider initial={initial}>
      <GlowShellInner />
    </GlowProvider>
  );
}
