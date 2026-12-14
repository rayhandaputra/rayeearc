import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import { Avatar, Button, Divider } from '~/components/core';
import {
  Archive,
  ArrowLeftRight,
  Award,
  Bell,
  Calendar,
  Clock,
  CreditCard,
  Dumbbell,
  LayoutGrid,
  Search,
  Settings,
  Share2,
  UserCheck,
  Users,
} from 'lucide-react';
import type { ErpInitialPayload, ErpNavItem } from '../types';

function NavItemIcon({ icon }: { icon: ErpNavItem['icon'] }) {
  switch (icon) {
    case 'users':
      return <Users className="h-3.5 w-3.5" />;
    case 'archive':
      return <Archive className="h-3.5 w-3.5" />;
    case 'dropin':
      return <UserCheck className="h-3.5 w-3.5" />;
    case 'referral':
      return <Share2 className="h-3.5 w-3.5" />;
    case 'loyalty':
      return <Award className="h-3.5 w-3.5" />;
  }
}

export function ErpShellView({ initial }: { initial: ErpInitialPayload }) {
  const [activeNav, setActiveNav] = useState(
    initial.navItems[0]?.id ?? 'daftar-member',
  );
  const groups = Array.from(
    new Set(initial.navItems.map((n) => n.group ?? 'Member')),
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--glow-canvas)] text-[var(--glow-text)]">
      {/* Fixed Full-width Topbar with Vertical Dividers */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-[var(--glow-border)] bg-[var(--glow-surface)] px-3.5">
        {/* Left: Logo | Breadcrumb | Live Status */}
        <div className="flex min-w-0 items-center gap-2.5 text-[12px]">
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-[var(--glow-text)]">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--glow-ink)] text-[11px] font-black text-[var(--glow-on-ink)]">
              M
            </span>
            <span className="text-[14px]">{initial.workspaceName}</span>
          </div>

          <Divider />
          <span className="font-medium text-[var(--glow-text-secondary)]">{initial.sectionName}</span>
          <Divider className="hidden md:inline-block" />

          <div className="hidden items-center gap-2 text-[11px] text-[var(--glow-text-muted)] md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
            <span className="tabular-nums">{initial.clockLabel}</span>
            <span>·</span>
            <span>{initial.dateLabel}</span>
            <Divider className="h-3.5" />
            <span>
              Aktif: <strong className="font-semibold text-[var(--glow-text)]">{initial.activeCount}</strong>
            </span>
            <Divider className="h-3.5" />
            <span>
              Hadir: <strong className="font-semibold text-[var(--glow-text)]">{initial.presentCount}</strong>
            </span>
          </div>
        </div>

        {/* Right: PRO | Hours | Glow UI | Bell | Profile */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-[var(--glow-border)] bg-[var(--glow-well)] px-2.5 py-0.5 text-[10.5px] md:inline-flex">
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--glow-text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
              PRO
            </span>
            <span className="h-3 w-px bg-[var(--glow-border)]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1 font-medium tabular-nums text-[var(--glow-text-muted)]">
              <Clock className="h-3 w-3 text-[var(--glow-text-subtle)]" />
              {initial.operationalHours}
            </span>
          </div>

          <Link
            to="/glow"
            title="Kembali ke Glow UI"
            className="hidden items-center gap-1 rounded-full border border-[var(--glow-border)] bg-[var(--glow-well)] px-2.5 py-1 text-[11px] font-medium text-[var(--glow-text-secondary)] transition-colors hover:bg-[var(--glow-hover)] hover:text-[var(--glow-text)] sm:inline-flex"
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span>Glow UI</span>
          </Link>

          <Divider className="hidden sm:inline-block" />

          <Button
            variant="icon"
            size="sm"
            aria-label="Notifications"
            className="rounded-full border border-[var(--glow-border)] bg-[var(--glow-well)]"
          >
            <Bell className="h-3.5 w-3.5" />
          </Button>

          <Divider />

          <Avatar name={initial.userName} subtitle={initial.userRole} />
        </div>
      </header>

      {/* Fixed Sidebars + Independently Scrollable Main Panel */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Fixed Left Icon Rail */}
        <aside className="hidden h-full w-12 shrink-0 flex-col items-center justify-between border-r border-[var(--glow-border)] bg-[var(--glow-surface)] py-3 sm:flex">
          <div className="flex flex-col items-center gap-1.5">
            {[
              { icon: Search, label: 'Cari', active: false },
              { icon: LayoutGrid, label: 'Dashboard', active: false },
              { icon: Users, label: 'Member', active: true },
              { icon: Dumbbell, label: 'Kelas', active: false },
              { icon: Calendar, label: 'Jadwal', active: false },
              { icon: CreditCard, label: 'Billing', active: false },
            ].map(({ icon: Icon, label, active }) => (
              <Button
                key={label}
                variant="icon"
                size="md"
                active={active}
                title={label}
              >
                <Icon className="h-4 w-4" />
              </Button>
            ))}
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <Link
              to="/settings"
              title="Settings & Workspace"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--glow-text-muted)] transition-colors hover:bg-[var(--glow-hover)] hover:text-[var(--glow-text)]"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </aside>

        {/* Fixed Secondary Sidebar */}
        <aside className="hidden h-full w-52 shrink-0 flex-col overflow-y-auto border-r border-[var(--glow-border)] bg-[var(--glow-surface)] px-2.5 py-3.5 lg:flex">
          <div className="space-y-4">
            {groups.map((group) => (
              <div key={group}>
                <p className="px-2.5 pb-1 text-[10.5px] font-medium text-[var(--glow-text-subtle)]">
                  {group}
                </p>
                <ul className="space-y-0.5">
                  {initial.navItems
                    .filter((i) => (i.group ?? 'Member') === group)
                    .map((item) => (
                      <li key={item.id}>
                        <Button
                          variant="nav"
                          active={item.id === activeNav}
                          onClick={() => setActiveNav(item.id)}
                          className="gap-2"
                        >
                          <NavItemIcon icon={item.icon} />
                          <span>{item.label}</span>
                        </Button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Only Main Panel Content Scrolls */}
        <main className="h-full min-w-0 flex-1 overflow-y-auto bg-[var(--glow-canvas)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
