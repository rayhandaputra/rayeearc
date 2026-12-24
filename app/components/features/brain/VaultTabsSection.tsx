import { useState } from 'react';
import { Link } from 'react-router';
import { Archive, BookOpen, CheckCircle2, Inbox, PauseCircle, Target } from 'lucide-react';
import type { BrainItem, ItemStatus } from '~/modules/brain/constant';
import { readNotebookMetadata } from '~/modules/brain/notebook-sync';

type VaultTab = 'inbox' | 'parked' | 'done';

interface VaultTabsSectionProps {
  inboxItems: BrainItem[];
  parkedItems: BrainItem[];
  doneItems: BrainItem[];
  isDark: boolean;
  busyId: string | null;
  onChangeStatus: (id: string, status: ItemStatus) => Promise<void>;
}

export function VaultTabsSection({
  inboxItems,
  parkedItems,
  doneItems,
  isDark,
  busyId,
  onChangeStatus,
}: VaultTabsSectionProps) {
  const [activeTab, setActiveTab] = useState<VaultTab>('inbox');

  const tabs: Array<{ id: VaultTab; label: string; count: number; icon: typeof Inbox }> = [
    { id: 'inbox', label: 'Inbox', count: inboxItems.length, icon: Inbox },
    { id: 'parked', label: 'Parked', count: parkedItems.length, icon: Archive },
    { id: 'done', label: 'Done', count: doneItems.length, icon: CheckCircle2 },
  ];

  const currentItems =
    activeTab === 'inbox'
      ? inboxItems
      : activeTab === 'parked'
        ? parkedItems
        : doneItems;

  return (
    <section
      className={`rounded-2xl border p-4 ${
        isDark
          ? 'border-[#332d2a] bg-[#25211f]'
          : 'border-[#e2dad2] bg-[#fbf9f6]'
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                selected
                  ? isDark
                    ? 'bg-[#f5f0eb] text-[#1c1918]'
                    : 'bg-[#281c1d] text-[#fffcfa]'
                  : isDark
                    ? 'text-[#b7aca5] hover:bg-[#312b28]'
                    : 'text-[#6c625f] hover:bg-[#efe9e2]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
              <span className="opacity-75">({tab.count})</span>
            </button>
          );
        })}
      </div>

      {currentItems.length === 0 ? (
        <p
          className={`py-6 text-center text-xs ${
            isDark ? 'text-[#8c817b]' : 'text-[#827772]'
          }`}
        >
          Tidak ada item di tab {activeTab}.
        </p>
      ) : (
        <ul className="divide-y divide-[#e6dfd7]/40">
          {currentItems.map((item) => {
            const isBusy = busyId === item.id;
            const notebookMeta = readNotebookMetadata(item);
            const notebookHref = notebookMeta
              ? notebookMeta.notebookPageId
                ? `/glow/notebook?pageId=${encodeURIComponent(notebookMeta.notebookPageId)}`
                : `/glow/notebook?category=${encodeURIComponent(notebookMeta.notebookCategory)}`
              : null;

            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    {notebookMeta && (
                      <span
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--kn-amber-soft)',
                          color: 'var(--kn-amber-text)',
                        }}
                      >
                        {notebookMeta.progressPercent}%
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[11px] capitalize ${
                      isDark ? 'text-[#8c817b]' : 'text-[#827772]'
                    }`}
                  >
                    {item.type}
                    {item.nextMicroStep ? ` · ${item.nextMicroStep}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {notebookHref && (
                    <Link
                      to={notebookHref}
                      className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-opacity hover:opacity-80"
                      style={{
                        borderColor: 'var(--pal-gray-300)',
                        color: 'var(--pal-cyan-500)',
                      }}
                    >
                      <BookOpen className="h-3 w-3" />
                      Notebook
                    </Link>
                  )}
                  {activeTab !== 'done' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onChangeStatus(item.id, 'active')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90 disabled:opacity-45 ${
                        isDark
                          ? 'bg-[#d39655] text-[#1c1918]'
                          : 'bg-[#281c1d] text-[#fffcfa]'
                      }`}
                    >
                      <Target className="h-3 w-3" />
                      Focus
                    </button>
                  )}

                  {activeTab === 'inbox' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onChangeStatus(item.id, 'parked')}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-45 ${
                        isDark
                          ? 'border-[#3d3632] text-[#cfc5bd] hover:bg-[#2f2a27]'
                          : 'border-[#d8cfc6] text-[#5b514d] hover:bg-[#efe9e2]'
                      }`}
                    >
                      <PauseCircle className="h-3 w-3" />
                      Park
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
