import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eraser,
  FileText,
  FolderOpen,
  Highlighter,
  Image as ImageIcon,
  Italic,
  LayoutGrid,
  List,
  ListOrdered,
  Mic,
  Minus,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Pin,
  Plus,
  Redo2,
  RemoveFormatting,
  Save,
  Strikethrough,
  Tag,
  Target,
  Trash2,
  Underline,
  Undo2,
  X,
} from 'lucide-react';
import { brainApi } from '~/modules/brain/api';
import type { BrainItem, ItemType } from '~/modules/brain/constant';
import {
  activateSectionTracking,
  logProgressStatement,
  promotePageAsMaster,
  readNotebookMetadata,
  stripHtmlToExcerpt,
  syncNotebookPageToBrain,
  toggleChildPageDone,
  unsyncNotebookTracking,
} from '~/modules/brain/notebook-sync';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

type ToolMode = 'type' | 'pencil' | 'marker' | 'eraser';
type ViewMode = 'paper' | 'grid';

const SUGGESTED_CATEGORIES = ['General', 'Trading Learn', 'Journal', 'Ideas'];
const PAGE_ORDER_STORAGE_KEY = 'glow-notebook-page-order';

interface EmbeddedImage {
  raw: string;
  alt: string;
  src: string;
}

function extractMarkdownImages(content: string): EmbeddedImage[] {
  const regex = /!\[([^\]]*)\]\(([^)]+)\)/g;
  const results: EmbeddedImage[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    results.push({ raw: match[0], alt: match[1] || 'image', src: match[2] });
  }
  return results;
}

function removeMarkdownImage(content: string, rawToken: string): string {
  return content
    .replace(rawToken, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function compressImageToDataUrl(file: File, maxWidth = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface NotebookContextValue {
  pages: ReturnType<typeof useGlowStore>['state']['notebookPages'];
  activePage: ReturnType<typeof useGlowStore>['state']['notebookPages'][number] | undefined;
  setActivePageId: (id: string) => void;
  toolMode: ToolMode;
  setToolMode: (m: ToolMode) => void;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  draftCategory: string;
  setDraftCategory: (c: string) => void;
  draftTitle: string;
  draftContent: string;
  saveState: 'idle' | 'dirty' | 'saved';
  collapsed: Record<string, boolean>;
  setCollapsed: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  newCategoryMode: boolean;
  setNewCategoryMode: (v: boolean) => void;
  groupedPages: [string, ReturnType<typeof useGlowStore>['state']['notebookPages']][];
  knownCategories: string[];
  flushSave: (pageId: string, category: string, title: string, content: string) => void;
  handleAddPage: (category?: string) => void;
  handleCategoryChange: (category: string) => void;
  handleTitleChange: (title: string) => void;
  handleContentChange: (content: string) => void;
  brainItems: BrainItem[];
  brainSyncState: 'idle' | 'syncing' | 'synced';
  brainBusy: boolean;
  trackSectionInBrain: (category: string, type: ItemType) => Promise<void>;
  promotePageInBrain: (pageId: string, type: ItemType) => Promise<void>;
  logBrainProgress: (item: BrainItem, statement?: string, nextPercent?: number) => Promise<void>;
  toggleChildInBrain: (child: BrainItem, parent: BrainItem) => Promise<void>;
  unsyncItemInBrain: (item: BrainItem) => Promise<void>;
  reorderPage: (pageId: string, direction: 'up' | 'down') => void;
  insertImageFile: (file: File) => Promise<void>;
}

const NotebookContext = createContext<NotebookContextValue | null>(null);

function useNotebook() {
  const ctx = useContext(NotebookContext);
  if (!ctx) throw new Error('useNotebook must be used inside GlowNotebookPage');
  return ctx;
}

export function GlowNotebookPage({
  sidebar = [],
  main = [],
}: {
  sidebar?: ReactNode[];
  main?: ReactNode[];
}) {
  const { state, addNotebookPage, saveNotebookPage, reorderNotebookPage } = useGlowStore();
  const pages = state.notebookPages;
  const [searchParams] = useSearchParams();

  const [activePageId, setActivePageId] = useState<string>(pages[0]?.id ?? '');
  const [toolMode, setToolMode] = useState<ToolMode>('type');
  const [viewMode, setViewMode] = useState<ViewMode>('paper');
  const [draftCategory, setDraftCategory] = useState<string>('General');
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftContent, setDraftContent] = useState<string>('');
  const [saveState, setSaveState] = useState<'idle' | 'dirty' | 'saved'>('idle');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [newCategoryMode, setNewCategoryMode] = useState<boolean>(false);
  const [brainItems, setBrainItems] = useState<BrainItem[]>([]);
  const [brainSyncState, setBrainSyncState] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [brainBusy, setBrainBusy] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const brainItemsRef = useRef<BrainItem[]>([]);
  brainItemsRef.current = brainItems;

  useEffect(() => {
    let active = true;
    brainApi
      .fetchItems()
      .then((items) => {
        if (!active || !Array.isArray(items)) return;
        setBrainItems(items.filter((it) => readNotebookMetadata(it) !== null));
      })
      .catch(() => {
        // Brain backend opsional jika offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const targetPageId = searchParams.get('pageId');
    const targetCategory = searchParams.get('category');
    if (targetPageId) {
      const matched = pages.find((p) => p.id === targetPageId);
      if (matched) {
        setActivePageId(matched.id);
        return;
      }
    }
    if (targetCategory) {
      const matched = pages.find(
        (p) => (p.category || 'General').toLowerCase() === targetCategory.toLowerCase(),
      );
      if (matched) {
        setActivePageId(matched.id);
      }
    }
  }, [searchParams, pages]);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];

  const groupedPages = useMemo(() => {
    let savedOrder: string[] = [];
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(PAGE_ORDER_STORAGE_KEY);
        if (raw) savedOrder = JSON.parse(raw) as string[];
      } catch {
        savedOrder = [];
      }
    }
    const orderMap = new Map(savedOrder.map((id, idx) => [id, idx]));
    const orderedPages =
      orderMap.size === 0
        ? pages
        : [...pages].sort((a, b) => {
            const idxA = orderMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
            const idxB = orderMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
            return idxA - idxB;
          });

    const groups = new Map<string, typeof pages>();
    for (const page of orderedPages) {
      const cat = page.category?.trim() || 'General';
      const list = groups.get(cat) ?? [];
      list.push(page);
      groups.set(cat, list);
    }
    return Array.from(groups.entries());
  }, [pages]);

  const knownCategories = useMemo(() => {
    const set = new Set<string>(SUGGESTED_CATEGORIES);
    for (const page of pages) {
      if (page.category?.trim()) set.add(page.category.trim());
    }
    return Array.from(set);
  }, [pages]);

  useEffect(() => {
    if (activePage && activePage.id !== activePageId) {
      setActivePageId(activePage.id);
    }
  }, [activePage, activePageId]);

  useEffect(() => {
    if (!activePage) return;
    setDraftCategory(activePage.category || 'General');
    setDraftTitle(activePage.title);
    setDraftContent(activePage.content);
    setSaveState('idle');
    setNewCategoryMode(false);
  }, [activePage?.id]);

  const mergeBrainItems = (incoming: BrainItem[]) => {
    setBrainItems((prev) => {
      const map = new Map(prev.map((it) => [it.id, it]));
      for (const item of incoming) map.set(item.id, item);
      return Array.from(map.values());
    });
  };

  const flushSave = (pageId: string, category: string, title: string, content: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const cleanCat = category.trim() || 'General';
    saveNotebookPage(pageId, { category: cleanCat, title, content });
    setSaveState('saved');

    const currentBrainItems = brainItemsRef.current;
    if (currentBrainItems.length > 0) {
      setBrainSyncState('syncing');
      void syncNotebookPageToBrain({
        page: { id: pageId, category: cleanCat, title, content },
        existingItems: currentBrainItems,
      })
        .then((updated) => {
          if (updated) mergeBrainItems([updated]);
          setBrainSyncState('synced');
        })
        .catch(() => setBrainSyncState('idle'));
    }
  };

  const trackSectionInBrain = async (category: string, type: ItemType) => {
    setBrainBusy(true);
    setBrainSyncState('syncing');
    try {
      const catPages = pages.filter(
        (p) => (p.category?.trim() || 'General').toLowerCase() === category.toLowerCase(),
      );
      const created = await activateSectionTracking({
        category,
        pages: catPages,
        type,
        existingItems: brainItemsRef.current,
      });
      mergeBrainItems(created);
      setBrainSyncState('synced');
    } finally {
      setBrainBusy(false);
    }
  };

  const promotePageInBrain = async (pageId: string, type: ItemType) => {
    const page = pages.find((p) => p.id === pageId);
    if (!page) return;
    setBrainBusy(true);
    setBrainSyncState('syncing');
    try {
      const promoted = await promotePageAsMaster({
        page,
        type,
        existingItems: brainItemsRef.current,
      });
      mergeBrainItems([promoted]);
      setBrainSyncState('synced');
    } finally {
      setBrainBusy(false);
    }
  };

  const logBrainProgress = async (
    item: BrainItem,
    statement?: string,
    nextPercent?: number,
  ) => {
    setBrainBusy(true);
    setBrainSyncState('syncing');
    try {
      const children = brainItemsRef.current.filter((c) => c.parentId === item.id);
      const updated = await logProgressStatement({
        item,
        statement,
        nextPercent,
        children,
      });
      mergeBrainItems([updated]);
      setBrainSyncState('synced');
    } finally {
      setBrainBusy(false);
    }
  };

  const toggleChildInBrain = async (child: BrainItem, parent: BrainItem) => {
    setBrainBusy(true);
    setBrainSyncState('syncing');
    try {
      const siblings = brainItemsRef.current.filter((c) => c.parentId === parent.id);
      const { updatedChild, updatedParent } = await toggleChildPageDone({
        child,
        parent,
        siblings,
      });
      mergeBrainItems([updatedChild, updatedParent]);
      setBrainSyncState('synced');
    } finally {
      setBrainBusy(false);
    }
  };

  const unsyncItemInBrain = async (item: BrainItem) => {
    setBrainBusy(true);
    setBrainSyncState('syncing');
    try {
      const archivedIds = await unsyncNotebookTracking({
        target: item,
        allItems: brainItemsRef.current,
      });
      const archivedSet = new Set(archivedIds);
      setBrainItems((prev) => prev.filter((it) => !archivedSet.has(it.id)));
      setBrainSyncState('idle');
    } finally {
      setBrainBusy(false);
    }
  };

  const insertImageFile = async (file: File) => {
    if (!activePage) return;
    const dataUrl = await compressImageToDataUrl(file);
    const alt = file.name.replace(/\.[^.]+$/, '') || 'image';
    const token = `![${alt}](${dataUrl})`;
    const nextContent = draftContent.trim()
      ? `${draftContent.trimEnd()}\n\n${token}`
      : token;
    setDraftContent(nextContent);
    flushSave(activePage.id, draftCategory, draftTitle, nextContent);
  };

  const scheduleSave = (category: string, title: string, content: string) => {
    if (!activePage) return;
    setSaveState('dirty');
    if (timerRef.current) clearTimeout(timerRef.current);
    const targetId = activePage.id;
    timerRef.current = setTimeout(() => {
      flushSave(targetId, category, title, content);
    }, 600);
  };

  const handleAddPage = (category?: string) => {
    addNotebookPage(category || activePage?.category || 'General');
    setSaveState('idle');
  };

  const handleCategoryChange = (category: string) => {
    setDraftCategory(category);
    if (activePage) {
      flushSave(activePage.id, category, draftTitle, draftContent);
    }
  };

  const handleTitleChange = (title: string) => {
    setDraftTitle(title);
    scheduleSave(draftCategory, title, draftContent);
  };

  const handleContentChange = (content: string) => {
    setDraftContent(content);
    scheduleSave(draftCategory, draftTitle, content);
  };

  return (
    <NotebookContext.Provider
      value={{
        pages,
        activePage,
        setActivePageId,
        toolMode,
        setToolMode,
        viewMode,
        setViewMode,
        draftCategory,
        setDraftCategory,
        draftTitle,
        draftContent,
        saveState,
        collapsed,
        setCollapsed,
        newCategoryMode,
        setNewCategoryMode,
        groupedPages,
        knownCategories,
        flushSave,
        handleAddPage,
        handleCategoryChange,
        handleTitleChange,
        handleContentChange,
        brainItems,
        brainSyncState,
        brainBusy,
        trackSectionInBrain,
        promotePageInBrain,
        logBrainProgress,
        toggleChildInBrain,
        unsyncItemInBrain,
        reorderPage: reorderNotebookPage,
        insertImageFile,
      }}
    >
      <section className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[260px_1fr]">
        {sidebar}
        <div className="flex flex-col gap-3.5">{main}</div>
      </section>
    </NotebookContext.Provider>
  );
}

export function GlowNotebookPages() {
  const { t } = useGlowI18n();
  const {
    activePage,
    setActivePageId,
    viewMode,
    setViewMode,
    draftTitle,
    collapsed,
    setCollapsed,
    groupedPages,
    handleAddPage,
    brainItems,
    brainBusy,
    trackSectionInBrain,
    promotePageInBrain,
    reorderPage,
  } = useNotebook();
  const [trackMenuCategory, setTrackMenuCategory] = useState<string | null>(null);

  return (
      <aside className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-4 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('notebook.pages')}</h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'grid' ? 'paper' : 'grid')}
              title={viewMode === 'grid' ? 'Tampilan Kertas' : 'Tampilan Grid Notion'}
              aria-label={viewMode === 'grid' ? 'Tampilan Kertas' : 'Tampilan Grid Notion'}
              className="flex h-7 w-7 items-center justify-center rounded-full border transition-colors"
              style={{
                borderColor: 'var(--glow-border)',
                backgroundColor: viewMode === 'grid' ? 'var(--glow-ink)' : 'var(--glow-well)',
                color: viewMode === 'grid' ? 'var(--glow-on-ink)' : 'var(--glow-text)',
              }}
            >
              {viewMode === 'grid' ? (
                <FileText className="h-3.5 w-3.5" />
              ) : (
                <LayoutGrid className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleAddPage()}
              aria-label="New page"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="glow-scroll mt-3.5 max-h-[520px] space-y-3 overflow-y-auto pr-1">
          {groupedPages.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#dfd7ce] px-3.5 py-4 text-center text-[12px] text-[#8b817c]">
              No pages yet. Click + to create one.
            </div>
          ) : (
            groupedPages.map(([category, groupItems]) => {
              const isCollapsed = Boolean(collapsed[category]);
              const sectionItem = brainItems.find((it) => {
                const meta = readNotebookMetadata(it);
                return (
                  meta?.trackScope === 'section' &&
                  meta.notebookCategory.toLowerCase() === category.toLowerCase() &&
                  it.parentId === null
                );
              });
              const sectionMeta = sectionItem ? readNotebookMetadata(sectionItem) : null;
              const isMenuOpen = trackMenuCategory === category;

              return (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsed((prev) => ({ ...prev, [category]: !prev[category] }))
                      }
                      className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7c726d] hover:text-[#2b1e20]"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="h-3 w-3 shrink-0" />
                      ) : (
                        <ChevronDown className="h-3 w-3 shrink-0" />
                      )}
                      <span className="truncate">{category}</span>
                      <span className="rounded-full bg-[#eae3dc] px-1.5 py-0.5 text-[10px] font-medium text-[#6f6560]">
                        {groupItems.length}
                      </span>
                      {sectionMeta && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--kn-amber-soft)',
                            color: 'var(--kn-amber-text)',
                          }}
                        >
                          <Brain className="h-2.5 w-2.5" />
                          {sectionMeta.progressPercent}%
                        </span>
                      )}
                    </button>
                    <div className="flex items-center gap-0.5">
                      {!sectionItem && (
                        <button
                          type="button"
                          disabled={brainBusy}
                          onClick={() =>
                            setTrackMenuCategory((prev) => (prev === category ? null : category))
                          }
                          title={t('notebook.trackProgress')}
                          aria-label={t('notebook.trackProgress')}
                          className="rounded-md p-1 transition-colors hover:bg-[var(--glow-hover)]"
                          style={{ color: 'var(--glow-text-muted)' }}
                        >
                          <Target className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleAddPage(category)}
                        title={`New page in ${category}`}
                        aria-label={`New page in ${category}`}
                        className="rounded-md p-1 text-[#8b817c] hover:bg-[#eae3dc] hover:text-[#2b1e20]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {isMenuOpen && !sectionItem && (
                    <div
                      className="mx-1 flex flex-wrap items-center gap-1 rounded-xl border p-1.5 text-[11px]"
                      style={{
                        borderColor: 'var(--glow-border)',
                        backgroundColor: 'var(--glow-well)',
                        color: 'var(--glow-text)',
                      }}
                    >
                      <span
                        className="px-1 font-medium"
                        style={{ color: 'var(--glow-text-secondary)' }}
                      >
                        {t('notebook.trackProgress')}:
                      </span>
                      {(
                        [
                          ['learning', t('notebook.typeLearning')],
                          ['project', t('notebook.typeProject')],
                          ['note', t('notebook.typeNote')],
                        ] as const
                      ).map(([typeKey, label]) => (
                        <button
                          key={typeKey}
                          type="button"
                          disabled={brainBusy}
                          onClick={() => {
                            setTrackMenuCategory(null);
                            void trackSectionInBrain(category, typeKey);
                          }}
                          className="rounded-lg px-2 py-0.5 font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
                          style={{
                            backgroundColor: 'var(--glow-ink)',
                            color: 'var(--glow-on-ink)',
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}

                  {!isCollapsed && (
                    <ul className="space-y-2">
                      {groupItems.map((page, pageIndex) => {
                        const active = activePage && page.id === activePage.id;
                        const pageBrain = brainItems.find((it) => {
                          const meta = readNotebookMetadata(it);
                          return meta?.notebookPageId === page.id;
                        });
                        const pageMeta = pageBrain ? readNotebookMetadata(pageBrain) : null;
                        const isStandaloneMaster =
                          Boolean(pageBrain) && pageBrain?.parentId === null;

                        return (
                          <li key={page.id} className="group relative">
                            <button
                              type="button"
                              onClick={() => {
                                setActivePageId(page.id);
                                if (viewMode === 'grid') setViewMode('paper');
                              }}
                              className={`w-full rounded-[16px] px-3.5 py-3 text-left transition-all ${
                                active
                                  ? 'bg-[#1e1718] text-[#fffcfa] shadow-[0_4px_12px_rgba(30,23,24,0.18)]'
                                  : 'border border-[#eae3dc] bg-[#faf8f5] text-[#2b1e20] hover:bg-[#f2ede7]'
                              }`}
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-1.5">
                                  {pageBrain && !isStandaloneMaster && (
                                    <CheckCircle2
                                      className="h-3.5 w-3.5 shrink-0"
                                      style={{
                                        color:
                                          pageBrain.status === 'done'
                                            ? 'var(--pal-cyan-500)'
                                            : 'var(--pal-slate-400)',
                                      }}
                                    />
                                  )}
                                  {isStandaloneMaster && pageMeta && (
                                    <span
                                      className="shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold"
                                      style={{
                                        backgroundColor: 'var(--kn-blue-soft)',
                                        color: 'var(--kn-teal)',
                                      }}
                                    >
                                      {pageMeta.progressPercent}%
                                    </span>
                                  )}
                                  <span className="truncate text-[13px] font-semibold">
                                    {(active ? draftTitle : page.title) || t('notebook.untitled')}
                                  </span>
                                </div>
                                <span
                                  className={`shrink-0 text-[11px] ${
                                    active ? 'text-[#b8afa9]' : 'text-[#9b918c]'
                                  }`}
                                >
                                  {page.updatedAt}
                                </span>
                              </div>
                              {!active && page.content && (
                                <p className="mt-1 truncate text-[11.5px] text-[#8b817c]">
                                  {stripHtmlToExcerpt(page.content, 80) || '📷 Gambar'}
                                </p>
                              )}
                            </button>
                            <div className="absolute right-2 bottom-2 hidden items-center gap-0.5 group-hover:flex">
                              {pageIndex > 0 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    reorderPage(page.id, 'up');
                                  }}
                                  title="Naikkan prioritas"
                                  aria-label="Naikkan prioritas"
                                  className="rounded-md p-1 opacity-85 transition-opacity hover:opacity-100"
                                  style={{
                                    backgroundColor: 'var(--glow-hover)',
                                    color: 'var(--glow-text)',
                                  }}
                                >
                                  <ArrowUp className="h-2.5 w-2.5" />
                                </button>
                              )}
                              {pageIndex < groupItems.length - 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    reorderPage(page.id, 'down');
                                  }}
                                  title="Turunkan prioritas"
                                  aria-label="Turunkan prioritas"
                                  className="rounded-md p-1 opacity-85 transition-opacity hover:opacity-100"
                                  style={{
                                    backgroundColor: 'var(--glow-hover)',
                                    color: 'var(--glow-text)',
                                  }}
                                >
                                  <ArrowDown className="h-2.5 w-2.5" />
                                </button>
                              )}
                              {!isStandaloneMaster && (
                                <button
                                  type="button"
                                  disabled={brainBusy}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void promotePageInBrain(
                                      page.id,
                                      sectionItem?.type ?? 'learning',
                                    );
                                  }}
                                  title={t('notebook.promoteMaster')}
                                  aria-label={t('notebook.promoteMaster')}
                                  className="rounded-md p-1 opacity-85 transition-opacity hover:opacity-100"
                                  style={{
                                    backgroundColor: 'var(--glow-hover)',
                                    color: 'var(--glow-text)',
                                  }}
                                >
                                  <Pin className="h-2.5 w-2.5" />
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>
  );
}

export function GlowNotebookToolbar() {
  const { t } = useGlowI18n();
  const {
    toolMode,
    setToolMode,
    viewMode,
    setViewMode,
    activePage,
    flushSave,
    saveState,
    draftCategory,
    draftTitle,
    draftContent,
    insertImageFile,
  } = useNotebook();
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="rounded-[22px] border border-[#e5ded6] bg-[#f4efe9] px-4 py-3 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          {/* Row 1: Mode Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#e5ddd4] pb-2.5">
            <button
              type="button"
              onClick={() => setToolMode('type')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                toolMode === 'type'
                  ? 'bg-[#281c1d] text-[#fffcfa] shadow-sm'
                  : 'text-[#5c524e] hover:bg-[#eae3dc]'
              }`}
            >
              <span className="font-serif text-[13px] font-bold">T</span>
              <span>{t('notebook.type')}</span>
            </button>

            <button
              type="button"
              onClick={() => setToolMode('pencil')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                toolMode === 'pencil'
                  ? 'bg-[#281c1d] text-[#fffcfa] shadow-sm'
                  : 'text-[#5c524e] hover:bg-[#eae3dc]'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{t('notebook.pencil')}</span>
            </button>

            <button
              type="button"
              onClick={() => setToolMode('marker')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                toolMode === 'marker'
                  ? 'bg-[#281c1d] text-[#fffcfa] shadow-sm'
                  : 'text-[#5c524e] hover:bg-[#eae3dc]'
              }`}
            >
              <Highlighter className="h-3.5 w-3.5" />
              <span>{t('notebook.marker')}</span>
            </button>

            <button
              type="button"
              onClick={() => setToolMode('eraser')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                toolMode === 'eraser'
                  ? 'bg-[#281c1d] text-[#fffcfa] shadow-sm'
                  : 'text-[#5c524e] hover:bg-[#eae3dc]'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>{t('notebook.eraser')}</span>
            </button>
          </div>

          {/* Row 2: Rich Text Controls */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[#5c524e]">
            <div className="flex flex-wrap items-center gap-1">
              {['H1', 'H2', 'Aa'].map((label) => (
                <button
                  key={label}
                  type="button"
                  className="rounded-lg px-2 py-1 text-[12px] font-semibold hover:bg-[#eae3dc] hover:text-[#2b1e20]"
                >
                  {label}
                </button>
              ))}

              <span className="mx-1 h-4 w-px bg-[#dfd7ce]" />

              <button type="button" aria-label="Bold" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Italic" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Underline" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Underline className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Strikethrough" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Strikethrough className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-[#dfd7ce]" />

              <button type="button" aria-label="Bullet list" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <List className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Numbered list" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <ListOrdered className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Divider" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Minus className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-[#dfd7ce]" />

              <button type="button" aria-label="Text color" className="rounded-lg px-2 py-1 text-[12px] font-bold underline decoration-2 hover:bg-[#eae3dc]">
                A
              </button>
              <button type="button" aria-label="Clear formatting" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <RemoveFormatting className="h-3.5 w-3.5" />
              </button>

              <span className="mx-1 h-4 w-px bg-[#dfd7ce]" />

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void insertImageFile(file);
                }}
              />
              <button
                type="button"
                aria-label="Insert image"
                title={t('notebook.insertImage')}
                onClick={() => imageInputRef.current?.click()}
                className="rounded-lg p-1.5 hover:bg-[#eae3dc]"
              >
                <ImageIcon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={viewMode === 'grid' ? 'Paper view' : 'Notion grid view'}
                title={viewMode === 'grid' ? 'Tampilan Kertas' : 'Tampilan Grid Notion'}
                onClick={() => setViewMode(viewMode === 'grid' ? 'paper' : 'grid')}
                className="rounded-lg p-1.5 hover:bg-[#eae3dc]"
                style={
                  viewMode === 'grid'
                    ? { backgroundColor: 'var(--glow-ink)', color: 'var(--glow-on-ink)' }
                    : undefined
                }
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Attach file" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Paperclip className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Voice note" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Mic className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {activePage && (
                <button
                  type="button"
                  onClick={() => flushSave(activePage.id, draftCategory, draftTitle, draftContent)}
                  className="flex items-center gap-1 rounded-lg bg-[#281c1d] px-2.5 py-1 text-[11.5px] font-medium text-[#fffcfa] transition-opacity hover:opacity-90"
                >
                  {saveState === 'saved' ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-3 w-3" />
                      <span>{saveState === 'dirty' ? 'Save*' : 'Save'}</span>
                    </>
                  )}
                </button>
              )}
              <button type="button" aria-label="Undo" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="Redo" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <Redo2 className="h-3.5 w-3.5" />
              </button>
              <button type="button" aria-label="More options" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
  );
}

export function GlowNotebookPaper() {
  const { t } = useGlowI18n();
  const {
    activePage,
    setActivePageId,
    viewMode,
    setViewMode,
    groupedPages,
    brainItems,
    draftCategory,
    setDraftCategory,
    draftTitle,
    draftContent,
    saveState,
    newCategoryMode,
    setNewCategoryMode,
    knownCategories,
    flushSave,
    handleAddPage,
    handleCategoryChange,
    handleTitleChange,
    handleContentChange,
    reorderPage,
    insertImageFile,
  } = useNotebook();

  if (viewMode === 'grid') {
    return (
      <div className="space-y-6 rounded-[20px] border border-[#e7e0d8] bg-[#fcfaf7] p-6 shadow-[0_4px_24px_rgba(40,28,29,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebe4dc] pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#2b1e20]">
              Section Grid View
            </h3>
            <p className="text-[12px] text-[#8b817c]">
              Klik kartu halaman untuk membuka & mengedit, atau atur urutan prioritas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('paper')}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium"
            style={{
              backgroundColor: 'var(--glow-ink)',
              color: 'var(--glow-on-ink)',
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Kembali ke Kertas</span>
          </button>
        </div>

        {groupedPages.map(([category, groupItems]) => {
          const sectionItem = brainItems.find((it) => {
            const meta = readNotebookMetadata(it);
            return (
              meta?.trackScope === 'section' &&
              meta.notebookCategory.toLowerCase() === category.toLowerCase() &&
              it.parentId === null
            );
          });
          const sectionMeta = sectionItem ? readNotebookMetadata(sectionItem) : null;

          return (
            <section key={category} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-[#7c726d]" />
                  <h4 className="text-[13px] font-semibold uppercase tracking-wider text-[#4a413e]">
                    {category}
                  </h4>
                  <span className="rounded-full bg-[#eae3dc] px-2 py-0.5 text-[10.5px] font-medium text-[#6f6560]">
                    {groupItems.length}
                  </span>
                  {sectionMeta && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                      style={{
                        backgroundColor: 'var(--kn-amber-soft)',
                        color: 'var(--kn-amber-text)',
                      }}
                    >
                      <Brain className="h-3 w-3" />
                      {sectionMeta.progressPercent}%
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleAddPage(category)}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-[#efeae4]"
                  style={{
                    borderColor: 'var(--glow-border)',
                    color: 'var(--glow-text)',
                  }}
                >
                  <Plus className="h-3 w-3" />
                  <span>{t('notebook.newPage')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {groupItems.map((page, idx) => {
                  const images = extractMarkdownImages(page.content);
                  const snippet = stripHtmlToExcerpt(page.content, 120);
                  const pageBrain = brainItems.find(
                    (it) => readNotebookMetadata(it)?.notebookPageId === page.id,
                  );
                  const pageMeta = pageBrain ? readNotebookMetadata(pageBrain) : null;

                  return (
                    <div
                      key={page.id}
                      onClick={() => {
                        setActivePageId(page.id);
                        setViewMode('paper');
                      }}
                      className="group flex cursor-pointer flex-col justify-between gap-2.5 rounded-[18px] border p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md"
                      style={{
                        borderColor:
                          activePage?.id === page.id
                            ? 'var(--glow-ink)'
                            : 'var(--glow-border)',
                        backgroundColor: 'var(--glow-well)',
                        color: 'var(--glow-text)',
                      }}
                    >
                      {images[0] && (
                        <div className="h-28 w-full overflow-hidden rounded-xl border border-[#e5ded6]">
                          <img
                            src={images[0].src}
                            alt={images[0].alt}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="line-clamp-1 text-[13.5px] font-semibold">
                            {page.title || t('notebook.untitled')}
                          </h5>
                          {pageMeta && (
                            <span
                              className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: 'var(--kn-amber-soft)',
                                color: 'var(--kn-amber-text)',
                              }}
                            >
                              {pageMeta.progressPercent}%
                            </span>
                          )}
                        </div>
                        <p className="line-clamp-3 text-[11.5px] leading-relaxed text-[#7b706b]">
                          {snippet || t('notebook.startWriting')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#ebe4dc] pt-2 text-[10.5px] text-[#9b918c]">
                        <span>{page.updatedAt}</span>
                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => reorderPage(page.id, 'up')}
                              title="Naikkan prioritas"
                              className="rounded p-1 hover:bg-[#eae3dc] hover:text-[#2b1e20]"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                          )}
                          {idx < groupItems.length - 1 && (
                            <button
                              type="button"
                              onClick={() => reorderPage(page.id, 'down')}
                              title="Turunkan prioritas"
                              className="rounded p-1 hover:bg-[#eae3dc] hover:text-[#2b1e20]"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  const embeddedImages = activePage ? extractMarkdownImages(draftContent) : [];

  return activePage ? (
          <div
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                flushSave(activePage.id, draftCategory, draftTitle, draftContent);
              }
            }}
            className="min-h-[540px] rounded-[20px] border border-[#e7e0d8] bg-[#fcfaf7] px-8 py-8 shadow-[0_4px_24px_rgba(40,28,29,0.05)] sm:px-12 sm:py-10"
          >
            {/* Section / Category Selector */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-[#9b918c]">
                <FolderOpen className="h-3 w-3" />
                Section
              </span>
              {newCategoryMode ? (
                <input
                  type="text"
                  autoFocus
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                  onBlur={() => {
                    setNewCategoryMode(false);
                    handleCategoryChange(draftCategory);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setNewCategoryMode(false);
                      handleCategoryChange(draftCategory);
                    }
                  }}
                  placeholder="Section name..."
                  className="rounded-full border border-[#d6cdc4] bg-[#f4efe9] px-3 py-0.5 text-[11.5px] font-medium text-[#2b1e20] outline-none"
                />
              ) : (
                <>
                  <select
                    aria-label="Notebook section"
                    value={draftCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="rounded-full border border-[#e5ddd4] bg-[#f4efe9] px-3 py-0.5 text-[11.5px] font-medium text-[#5c524e] outline-none hover:border-[#cfc5bb]"
                  >
                    {knownCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setNewCategoryMode(true)}
                    className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#d8cfc6] px-2.5 py-0.5 text-[11px] text-[#7c726d] hover:border-[#b5a99d] hover:text-[#2b1e20]"
                  >
                    <Tag className="h-2.5 w-2.5" />
                    <span>New section</span>
                  </button>
                </>
              )}
            </div>

            {/* Area Judul: Bersih tanpa garis */}
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => handleTitleChange(e.target.value)}
              onBlur={() => {
                if (saveState === 'dirty') {
                  flushSave(activePage.id, draftCategory, draftTitle, draftContent);
                }
              }}
              placeholder={t('notebook.untitled')}
              className="w-full bg-transparent text-[26px] font-bold leading-[36px] tracking-tight text-[#8f8580] placeholder-[#b8afa9] outline-none focus:text-[#2b1e20]"
            />

            {/* Area Tulis: Garis hanya di dalam textarea & sejajar dengan line-height 32px */}
            <textarea
              value={draftContent}
              onChange={(e) => handleContentChange(e.target.value)}
              onPaste={(e) => {
                const files = Array.from(e.clipboardData?.files ?? []);
                const imageFile = files.find((f) => f.type.startsWith('image/'));
                if (imageFile) {
                  e.preventDefault();
                  void insertImageFile(imageFile);
                }
              }}
              onBlur={() => {
                if (saveState === 'dirty') {
                  flushSave(activePage.id, draftCategory, draftTitle, draftContent);
                }
              }}
              placeholder={t('notebook.startWriting')}
              rows={15}
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, #ebe4dc 31px, #ebe4dc 32px)',
                backgroundAttachment: 'local', // Agar garis ikut bergulir saat teks di-scroll
              }}
              className="glow-scroll mt-3 w-full resize-none bg-transparent pr-2 text-[14.5px] leading-[32px] text-[#3b302d] placeholder-[#a89f99] outline-none"
            />

            {embeddedImages.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-[#ebe4dc] pt-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8b817c]">
                  Gambar Terlampir ({embeddedImages.length})
                </span>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {embeddedImages.map((img, i) => (
                    <div
                      key={`${img.alt}-${i}`}
                      className="group relative overflow-hidden rounded-xl border border-[#e5ded6] bg-[#faf8f5]"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="max-h-64 w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = removeMarkdownImage(draftContent, img.raw);
                          handleContentChange(next);
                          flushSave(activePage.id, draftCategory, draftTitle, next);
                        }}
                        title="Hapus gambar"
                        aria-label="Hapus gambar"
                        className="absolute top-2 right-2 rounded-full p-1 opacity-85 shadow-sm transition-opacity hover:opacity-100"
                        style={{
                          backgroundColor: 'var(--glow-ink)',
                          color: 'var(--glow-on-ink)',
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-[#e5ded6] bg-[#fcfaf7] p-8 text-center">
            <p className="text-[14px] text-[#8b817c]">No notebook page selected.</p>
            <button
              type="button"
              onClick={() => handleAddPage()}
              className="flex items-center gap-1.5 rounded-full bg-[#281c1d] px-4 py-2 text-[12.5px] font-medium text-[#fffcfa]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create first page</span>
            </button>
          </div>
        );
}

export function GlowNotebookProgressBar() {
  const { t } = useGlowI18n();
  const {
    activePage,
    draftCategory,
    brainItems,
    brainSyncState,
    brainBusy,
    logBrainProgress,
    toggleChildInBrain,
    promotePageInBrain,
    unsyncItemInBrain,
  } = useNotebook();
  const [statement, setStatement] = useState('');

  if (!activePage) return null;

  const pageItem = brainItems.find(
    (it) => readNotebookMetadata(it)?.notebookPageId === activePage.id,
  );
  const sectionItem = brainItems.find((it) => {
    const meta = readNotebookMetadata(it);
    return (
      meta?.trackScope === 'section' &&
      meta.notebookCategory.toLowerCase() ===
        (draftCategory.trim() || 'General').toLowerCase() &&
      it.parentId === null
    );
  });

  const targetItem =
    pageItem && pageItem.parentId === null ? pageItem : sectionItem ?? pageItem;

  if (!targetItem) return null;

  const targetMeta = readNotebookMetadata(targetItem);
  const percent = targetMeta?.progressPercent ?? 0;
  const isChildPage = Boolean(pageItem && sectionItem && pageItem.parentId === sectionItem.id);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = statement.trim();
    if (!trimmed || brainBusy) return;
    setStatement('');
    await logBrainProgress(targetItem, trimmed);
  };

  return (
    <div
      className="flex flex-col gap-2.5 rounded-[20px] border px-4 py-3 text-xs"
      style={{
        borderColor: 'var(--glow-border-subtle)',
        backgroundColor: 'var(--glow-surface)',
        color: 'var(--glow-text)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4" style={{ color: 'var(--pal-cyan-500)' }} />
          <span className="font-semibold" style={{ color: 'var(--glow-text)' }}>
            {targetItem.title}
          </span>
          <span
            className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--kn-amber-soft)',
              color: 'var(--kn-amber-text)',
            }}
          >
            {percent}%
          </span>
          {brainSyncState !== 'idle' && (
            <span className="text-[11px]" style={{ color: 'var(--glow-text-muted)' }}>
              {brainSyncState === 'syncing'
                ? t('notebook.syncingBrain')
                : t('notebook.syncedBrain')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isChildPage && pageItem && sectionItem && (
            <button
              type="button"
              disabled={brainBusy}
              onClick={() => void toggleChildInBrain(pageItem, sectionItem)}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
              style={{
                borderColor: 'var(--glow-border-strong)',
                backgroundColor:
                  pageItem.status === 'done'
                    ? 'var(--kn-blue-soft)'
                    : 'var(--glow-well)',
                color:
                  pageItem.status === 'done'
                    ? 'var(--kn-teal)'
                    : 'var(--glow-text)',
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{pageItem.status === 'done' ? 'Selesai' : 'Tandai Selesai'}</span>
            </button>
          )}
          {isChildPage && (
            <button
              type="button"
              disabled={brainBusy}
              onClick={() =>
                void promotePageInBrain(activePage.id, targetItem.type)
              }
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
              style={{
                borderColor: 'var(--glow-border-strong)',
                backgroundColor: 'var(--glow-well)',
                color: 'var(--glow-text-secondary)',
              }}
            >
              <Pin className="h-3 w-3" />
              <span>{t('notebook.promoteMaster')}</span>
            </button>
          )}
          <button
            type="button"
            disabled={brainBusy}
            onClick={() => void unsyncItemInBrain(targetItem)}
            title="Hapus / Batal sync dari Brain"
            aria-label="Hapus / Batal sync dari Brain"
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
            style={{
              borderColor: 'var(--glow-border-strong)',
              backgroundColor: 'var(--glow-well)',
              color: 'var(--pal-red-500)',
            }}
          >
            <Trash2 className="h-3 w-3" />
            <span>Batal Sync</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={percent}
          disabled={brainBusy}
          onChange={(e) => {
            const nextVal = Number(e.target.value);
            void logBrainProgress(targetItem, undefined, nextVal);
          }}
          className="h-1.5 w-32 cursor-pointer accent-[var(--glow-ink)]"
          aria-label="Progress percentage"
        />

        <form onSubmit={(e) => void handleLogSubmit(e)} className="flex min-w-[220px] flex-1 gap-1.5">
          <input
            type="text"
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder={t('notebook.logProgressPlaceholder')}
            className="flex-1 rounded-lg border px-2.5 py-1 text-[12px] outline-none"
            style={{
              borderColor: 'var(--glow-border)',
              backgroundColor: 'var(--glow-well)',
              color: 'var(--glow-text)',
            }}
          />
          <button
            type="submit"
            disabled={brainBusy || !statement.trim()}
            className="rounded-lg px-3 py-1 text-[11px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--glow-ink)',
              color: 'var(--glow-on-ink)',
            }}
          >
            {t('notebook.logProgressSave')}
          </button>
        </form>
      </div>
    </div>
  );
}

export function GlowNotebookView() {
  return (
    <GlowNotebookPage
      sidebar={[<GlowNotebookPages key="pages" />]}
      main={[
        <GlowNotebookToolbar key="toolbar" />,
        <GlowNotebookProgressBar key="progress" />,
        <GlowNotebookPaper key="paper" />,
      ]}
    />
  );
}
