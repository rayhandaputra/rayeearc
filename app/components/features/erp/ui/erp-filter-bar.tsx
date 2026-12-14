import { Columns3, Filter } from 'lucide-react';
import { Button, SearchInput } from '~/components/core';
import { useErpStore } from './erp-context';

export function ErpFilterBarView() {
  const { initial, query, setQuery, activeFilter, setActiveFilter, filteredMembers } =
    useErpStore();

  const filterTabs = [
    { id: 'semua', label: 'Semua', count: initial.totalMembers },
    { id: 'aktif', label: 'Aktif', count: initial.activeCount },
    { id: 'belum-bayar', label: 'Belum Bayar', count: 8 },
    { id: 'daftar-mandiri', label: 'Daftar Mandiri', count: 7, dot: '#3b82f6' },
    { id: 'perpanjang', label: 'Perpanjang', count: 16, dot: '#ef4444' },
    { id: 'terlambat', label: 'Terlambat', count: 14 },
    { id: 'di-pause', label: 'Di-Pause', count: 19 },
    { id: 'segera-habis', label: 'Segera Habis', count: 19 },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          wrapperClassName="min-w-[240px]"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama, ID, atau telepon... (Enter)"
        />

        <Button variant="outline" size="md">
          <Filter className="h-3.5 w-3.5 text-[var(--glow-text-muted)]" />
          <span>Filter</span>
        </Button>

        <Button variant="outline" size="md">
          <Columns3 className="h-3.5 w-3.5 text-[var(--glow-text-muted)]" />
          <span>Tampilan</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((tab) => {
            const active = tab.id === activeFilter;
            return (
              <Button
                key={tab.id}
                variant="pill"
                active={active}
                onClick={() => setActiveFilter(tab.id)}
              >
                {tab.dot && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: tab.dot }}
                  />
                )}
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 text-[10px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#e8e1da] text-[#6c625f]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </Button>
            );
          })}
        </div>

        <span className="text-[11px] tabular-nums text-[var(--glow-text-muted)]">
          1–{filteredMembers.length} dari {initial.totalMembers} member
        </span>
      </div>
    </div>
  );
}
