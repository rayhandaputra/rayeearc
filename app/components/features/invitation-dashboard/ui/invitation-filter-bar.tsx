import { useState, type FormEvent } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useFetcher, useNavigate } from 'react-router';
import { encodeQuery } from '~/builder/query';
import type { DashboardTemplateOption } from '../types';

type FilterBarProps = {
  filterStatus: string;
  search: string;
  templates: DashboardTemplateOption[];
  canCreate: boolean;
};

const STATUS_OPTIONS = [
  { id: 'all', label: 'Semua' },
  { id: 'published', label: 'Published' },
  { id: 'draft', label: 'Draft' },
  { id: 'expired', label: 'Expired' },
];

export function InvitationFilterBar({
  filterStatus,
  search,
  templates,
  canCreate,
}: FilterBarProps) {
  const navigate = useNavigate();
  const fetcher = useFetcher<{ ok?: boolean; error?: string; createdId?: string }>();
  const [queryText, setQueryText] = useState(search);
  const [modalOpen, setModalOpen] = useState(false);

  const navigateWithParams = (nextFilter: string, nextSearch: string) => {
    const token = encodeQuery({
      filter: nextFilter === 'all' ? '' : nextFilter,
      mode: nextSearch.trim(),
    });
    navigate(token ? `/invitations/dashboard?q=${encodeURIComponent(token)}` : '/invitations/dashboard');
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigateWithParams(filterStatus, queryText);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-hairline bg-card p-1">
          {STATUS_OPTIONS.map((opt) => {
            const active = (filterStatus || 'all') === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => navigateWithParams(opt.id, queryText)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-ink text-on-ink'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-subtle" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Cari slug / nama..."
              className="w-44 rounded-lg border border-hairline bg-card py-1.5 pr-3 pl-8 text-xs text-foreground focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg border border-hairline bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-neutral/5"
          >
            Cari
          </button>
        </form>

        {canCreate && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 text-xs font-semibold text-on-ink hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Buat Undangan
          </button>
        )}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buat Undangan Baru"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-[var(--radius-base)] border border-hairline bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <h3 className="text-base font-semibold text-foreground">Buat Undangan Baru</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-muted hover:bg-neutral/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <fetcher.Form method="post" className="space-y-4 p-5">
              <input type="hidden" name="intent" value="invitation-create" />
              {fetcher.data?.error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {fetcher.data.error}
                </p>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-medium text-foreground">
                  Slug URL (`/u/:slug`)
                </label>
                <input
                  name="slug"
                  type="text"
                  required
                  pattern="[a-z0-9-]+"
                  placeholder="misal: rina-bagus"
                  className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-foreground">
                    Nama Mempelai Wanita
                  </label>
                  <input
                    name="brideName"
                    type="text"
                    required
                    placeholder="Rina Putri"
                    className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-foreground">
                    Nama Mempelai Pria
                  </label>
                  <input
                    name="groomName"
                    type="text"
                    required
                    placeholder="Bagus Pratama"
                    className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-foreground">
                  Template Awal
                </label>
                <select
                  name="templateId"
                  defaultValue={templates[0]?.id ?? 'floral-classic'}
                  className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground focus:outline-none"
                >
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg px-4 py-2 text-xs font-medium text-muted hover:bg-neutral/10"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={fetcher.state !== 'idle'}
                  className="rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-on-ink disabled:opacity-50"
                >
                  {fetcher.state !== 'idle' ? 'Membuat...' : 'Buat & Edit'}
                </button>
              </div>
            </fetcher.Form>
          </div>
        </div>
      )}
    </>
  );
}
