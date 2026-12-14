import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Bold,
  Check,
  ChevronDown,
  ChevronRight,
  Eraser,
  FolderOpen,
  Highlighter,
  Image as ImageIcon,
  Italic,
  List,
  ListOrdered,
  Mic,
  Minus,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Plus,
  Redo2,
  RemoveFormatting,
  Save,
  Strikethrough,
  Tag,
  Underline,
  Undo2,
} from 'lucide-react';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

type ToolMode = 'type' | 'pencil' | 'marker' | 'eraser';

const SUGGESTED_CATEGORIES = ['General', 'Trading Learn', 'Journal', 'Ideas'];

interface NotebookContextValue {
  pages: ReturnType<typeof useGlowStore>['state']['notebookPages'];
  activePage: ReturnType<typeof useGlowStore>['state']['notebookPages'][number] | undefined;
  setActivePageId: (id: string) => void;
  toolMode: ToolMode;
  setToolMode: (m: ToolMode) => void;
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
  const { state, addNotebookPage, saveNotebookPage } = useGlowStore();
  const pages = state.notebookPages;

  const [activePageId, setActivePageId] = useState<string>(pages[0]?.id ?? '');
  const [toolMode, setToolMode] = useState<ToolMode>('type');
  const [draftCategory, setDraftCategory] = useState<string>('General');
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftContent, setDraftContent] = useState<string>('');
  const [saveState, setSaveState] = useState<'idle' | 'dirty' | 'saved'>('idle');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [newCategoryMode, setNewCategoryMode] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];

  const groupedPages = useMemo(() => {
    const groups = new Map<string, typeof pages>();
    for (const page of pages) {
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

  const flushSave = (pageId: string, category: string, title: string, content: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const cleanCat = category.trim() || 'General';
    saveNotebookPage(pageId, { category: cleanCat, title, content });
    setSaveState('saved');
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
    draftTitle,
    collapsed,
    setCollapsed,
    groupedPages,
    handleAddPage,
  } = useNotebook();

  return (
      <aside className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-4 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('notebook.pages')}</h2>
          <button
            type="button"
            onClick={() => handleAddPage()}
            aria-label="New page"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="glow-scroll mt-3.5 max-h-[520px] space-y-3 overflow-y-auto pr-1">
          {groupedPages.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#dfd7ce] px-3.5 py-4 text-center text-[12px] text-[#8b817c]">
              No pages yet. Click + to create one.
            </div>
          ) : (
            groupedPages.map(([category, groupItems]) => {
              const isCollapsed = Boolean(collapsed[category]);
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
                    </button>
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

                  {!isCollapsed && (
                    <ul className="space-y-2">
                      {groupItems.map((page) => {
                        const active = activePage && page.id === activePage.id;
                        return (
                          <li key={page.id}>
                            <button
                              type="button"
                              onClick={() => setActivePageId(page.id)}
                              className={`w-full rounded-[16px] px-3.5 py-3 text-left transition-all ${
                                active
                                  ? 'bg-[#1e1718] text-[#fffcfa] shadow-[0_4px_12px_rgba(30,23,24,0.18)]'
                                  : 'border border-[#eae3dc] bg-[#faf8f5] text-[#2b1e20] hover:bg-[#f2ede7]'
                              }`}
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="truncate text-[13px] font-semibold">
                                  {(active ? draftTitle : page.title) || t('notebook.untitled')}
                                </span>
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
                                  {page.content}
                                </p>
                              )}
                            </button>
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
    activePage,
    flushSave,
    saveState,
    draftCategory,
    draftTitle,
    draftContent,
  } = useNotebook();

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

              <button type="button" aria-label="Insert image" className="rounded-lg p-1.5 hover:bg-[#eae3dc]">
                <ImageIcon className="h-3.5 w-3.5" />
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
  } = useNotebook();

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

export function GlowNotebookView() {
  return (
    <GlowNotebookPage
      sidebar={[<GlowNotebookPages key="pages" />]}
      main={[<GlowNotebookToolbar key="toolbar" />, <GlowNotebookPaper key="paper" />]}
    />
  );
}
