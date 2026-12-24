import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bot, RefreshCw } from 'lucide-react';
import { brainApi } from '~/modules/brain/api';
import type { BrainItem, ItemStatus } from '~/modules/brain/constant';
import {
  logProgressStatement,
  toggleChildPageDone,
} from '~/modules/brain/notebook-sync';
import { useGlowStore } from '../glow/ui/glow-context';
import { ActiveFocusSection } from './ActiveFocusSection';
import { AgentCommandDrawer } from './AgentCommandDrawer';
import { QuickCaptureBar } from './QuickCaptureBar';
import { VaultTabsSection } from './VaultTabsSection';

export function BrainWorkspaceView() {
  const { state } = useGlowStore();
  const isDark = state.isDark;

  const [items, setItems] = useState<BrainItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadItems = useCallback(async () => {
    setError(null);
    try {
      const data = await brainApi.fetchItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data Brain');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCapture = async (title: string) => {
    const created = await brainApi.createItem({
      title,
      status: 'inbox',
      type: 'note',
    });
    setItems((prev) => [created, ...prev]);
  };

  const handleChangeStatus = async (id: string, status: ItemStatus) => {
    setBusyId(id);
    try {
      const updated = await brainApi.updateItemStatus(id, status);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateNextMicroStep = async (
    id: string,
    nextMicroStep: string | null,
  ) => {
    setBusyId(id);
    try {
      const updated = await brainApi.updateNextMicroStep(id, nextMicroStep);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
    } finally {
      setBusyId(null);
    }
  };

  const childrenByParentId = useMemo(() => {
    const map: Record<string, BrainItem[]> = {};
    for (const item of items) {
      if (!item.parentId) continue;
      if (!map[item.parentId]) map[item.parentId] = [];
      map[item.parentId].push(item);
    }
    return map;
  }, [items]);

  const handleLogProgress = async (
    item: BrainItem,
    statement?: string,
    nextPercent?: number,
  ) => {
    setBusyId(item.id);
    try {
      const children = childrenByParentId[item.id] ?? [];
      const updated = await logProgressStatement({
        item,
        statement,
        nextPercent,
        children,
      });
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleChildDone = async (child: BrainItem, parent: BrainItem) => {
    setBusyId(child.id);
    try {
      const siblings = childrenByParentId[parent.id] ?? [];
      const { updatedChild, updatedParent } = await toggleChildPageDone({
        child,
        parent,
        siblings,
      });
      setItems((prev) =>
        prev.map((it) => {
          if (it.id === updatedChild.id) return updatedChild;
          if (it.id === updatedParent.id) return updatedParent;
          return it;
        }),
      );
    } finally {
      setBusyId(null);
    }
  };

  const topLevelItems = useMemo(
    () => items.filter((i) => !i.parentId),
    [items],
  );

  const activeItems = useMemo(
    () => topLevelItems.filter((i) => i.status === 'active'),
    [topLevelItems],
  );
  const inboxItems = useMemo(
    () => topLevelItems.filter((i) => i.status === 'inbox'),
    [topLevelItems],
  );
  const parkedItems = useMemo(
    () => topLevelItems.filter((i) => i.status === 'parked'),
    [topLevelItems],
  );
  const doneItems = useMemo(
    () => topLevelItems.filter((i) => i.status === 'done'),
    [topLevelItems],
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Brain Dump & Focus
          </h1>
          <p
            className={`text-xs ${
              isDark ? 'text-[#9e928b]' : 'text-[#756b66]'
            }`}
          >
            Tuangkan cepat ke Inbox, pilih satu-dua untuk Active Focus, dan
            parkirkan sisanya.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadItems()}
            title="Refresh"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              isDark
                ? 'border-[#332d2a] bg-[#25211f] text-[#cfc5bd] hover:bg-[#2f2a27]'
                : 'border-[#dfd7cf] bg-[#fbf9f6] text-[#5e5450] hover:bg-[#f0e9e1]'
            }`}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#b86b68] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90"
          >
            <Bot className="h-3.5 w-3.5" />
            Ask AI (⌘K)
          </button>
        </div>
      </div>

      <QuickCaptureBar isDark={isDark} onCapture={handleCapture} />

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-500">
          {error}
        </div>
      )}

      <ActiveFocusSection
        items={activeItems}
        childrenByParentId={childrenByParentId}
        isDark={isDark}
        busyId={busyId}
        onChangeStatus={handleChangeStatus}
        onUpdateNextMicroStep={handleUpdateNextMicroStep}
        onLogProgress={handleLogProgress}
        onToggleChildDone={handleToggleChildDone}
      />

      <VaultTabsSection
        inboxItems={inboxItems}
        parkedItems={parkedItems}
        doneItems={doneItems}
        isDark={isDark}
        busyId={busyId}
        onChangeStatus={handleChangeStatus}
      />

      <AgentCommandDrawer
        open={drawerOpen}
        isDark={isDark}
        onClose={() => setDrawerOpen(false)}
        onAgentFinished={loadItems}
      />
    </div>
  );
}
