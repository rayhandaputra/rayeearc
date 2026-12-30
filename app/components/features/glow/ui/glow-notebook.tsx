import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bold,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  Eraser,
  FileText,
  Folder,
  FolderInput,
  FolderOpen,
  FolderPlus,
  GripVertical,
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
import type { NotebookGroup } from '../types';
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
const COLLAPSED_STORAGE_KEY = 'glow-notebook-collapsed';

function loadCollapsedState(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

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
  groups: NotebookGroup[];
  activePage: ReturnType<typeof useGlowStore>['state']['notebookPages'][number] | undefined;
  setActivePageId: (id: string) => void;
  activeGroupId: string | null;
  setActiveGroupId: (id: string | null) => void;
  activeSectionIndex: string | null;
  setActiveSectionIndex: (section: string | null) => void;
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
  isNodeCollapsed: (key: string) => boolean;
  toggleNodeCollapsed: (key: string) => void;
  newCategoryMode: boolean;
  setNewCategoryMode: (v: boolean) => void;
  groupedPages: [string, ReturnType<typeof useGlowStore>['state']['notebookPages']][];
  sectionsList: string[];
  knownCategories: string[];
  getChildGroups: (section: string, parentId: string | null) => NotebookGroup[];
  getNotesInGroup: (section: string, groupId: string | null) => ReturnType<typeof useGlowStore>['state']['notebookPages'];
  countNotesInGroup: (groupId: string) => number;
  countNotesInSection: (section: string) => number;
  getGroupDepth: (groupId: string) => number;
  getGroupPath: (groupId: string | null | undefined) => NotebookGroup[];
  moveTargetPageId: string | null;
  setMoveTargetPageId: (id: string | null) => void;
  flushSave: (pageId: string, category: string, title: string, content: string, groupId?: string | null) => void;
  handleAddPage: (category?: string, groupId?: string | null) => void;
  handleCategoryChange: (category: string) => void;
  handleTitleChange: (title: string) => void;
  handleContentChange: (content: string) => void;
  movePageTo: (pageId: string, targetSection: string, targetGroupId: string | null) => void;
  deletePage: (pageId: string) => Promise<void>;
  deleteSection: (sectionName: string) => Promise<void>;
  createGroup: (section: string, name: string, parentId?: string | null) => Promise<void>;
  updateGroup: (id: string, patch: { section?: string; parent_id?: string | null; name?: string; sort_order?: number }) => Promise<void>;
  deleteGroup: (id: string, mode?: 'promote' | 'cascade') => Promise<void>;
  reorderGroup: (groupId: string, direction: 'up' | 'down') => Promise<void>;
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
  const {
    state,
    addNotebookPage,
    saveNotebookPage,
    deleteNotebookPage,
    deleteNotebookSection,
    addNotebookGroup,
    updateNotebookGroup,
    deleteNotebookGroup,
    reorderNotebookGroup,
    reorderNotebookPage,
  } = useGlowStore();
  const pages = state.notebookPages;
  const groups = state.notebookGroups ?? [];
  const [searchParams] = useSearchParams();

  const [activePageId, setActivePageId] = useState<string>(pages[0]?.id ?? '');
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [activeSectionIndex, setActiveSectionIndex] = useState<string | null>(null);
  const [moveTargetPageId, setMoveTargetPageId] = useState<string | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>('type');
  const [viewMode, setViewMode] = useState<ViewMode>('paper');
  const [draftCategory, setDraftCategory] = useState<string>('General');
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftContent, setDraftContent] = useState<string>('');
  const [saveState, setSaveState] = useState<'idle' | 'dirty' | 'saved'>('idle');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => loadCollapsedState());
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

    const groupsMap = new Map<string, typeof pages>();
    for (const page of orderedPages) {
      const cat = page.category?.trim() || 'General';
      const list = groupsMap.get(cat) ?? [];
      list.push(page);
      groupsMap.set(cat, list);
    }
    return Array.from(groupsMap.entries());
  }, [pages]);

  const sectionsList = useMemo(() => {
    const map = new Map<string, string>();
    for (const [cat] of groupedPages) {
      map.set(cat.toLowerCase(), cat);
    }
    for (const g of groups) {
      const sec = g.section?.trim() || 'General';
      if (!map.has(sec.toLowerCase())) {
        map.set(sec.toLowerCase(), sec);
      }
    }
    return Array.from(map.values());
  }, [groupedPages, groups]);

  const knownCategories = useMemo(() => {
    const set = new Set<string>(SUGGESTED_CATEGORIES);
    for (const page of pages) {
      if (page.category?.trim()) set.add(page.category.trim());
    }
    for (const g of groups) {
      if (g.section?.trim()) set.add(g.section.trim());
    }
    return Array.from(set);
  }, [pages, groups]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(collapsed));
    } catch {
      // ignore storage quota errors
    }
  }, [collapsed]);

  const isNodeCollapsed = (key: string) => collapsed[key] !== false;
  const toggleNodeCollapsed = (key: string) => {
    setCollapsed((prev) => ({ ...prev, [key]: prev[key] === false }));
  };

  const orderedPages = useMemo(() => {
    const flat: typeof pages = [];
    for (const [, items] of groupedPages) flat.push(...items);
    return flat;
  }, [groupedPages]);

  const getChildGroups = (section: string, parentId: string | null) =>
    groups
      .filter(
        (g) =>
          (g.section?.trim() || 'General').toLowerCase() === section.toLowerCase() &&
          (g.parent_id ?? null) === parentId,
      )
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.name.localeCompare(b.name));

  const getNotesInGroup = (section: string, groupId: string | null) =>
    orderedPages.filter(
      (p) =>
        (p.category?.trim() || 'General').toLowerCase() === section.toLowerCase() &&
        (p.group_id ?? null) === groupId,
    );

  const countNotesInGroup = (groupId: string): number => {
    const direct = orderedPages.filter((p) => p.group_id === groupId).length;
    const children = groups.filter((g) => g.parent_id === groupId);
    return direct + children.reduce((sum, child) => sum + countNotesInGroup(child.id), 0);
  };

  const countNotesInSection = (section: string): number =>
    orderedPages.filter(
      (p) => (p.category?.trim() || 'General').toLowerCase() === section.toLowerCase(),
    ).length;

  const getGroupDepth = (groupId: string): number => {
    const g = groups.find((item) => item.id === groupId);
    return g?.parent_id ? 2 : 1;
  };

  const getGroupPath = (groupId: string | null | undefined): NotebookGroup[] => {
    if (!groupId) return [];
    const target = groups.find((g) => g.id === groupId);
    if (!target) return [];
    if (target.parent_id) {
      const parent = groups.find((g) => g.id === target.parent_id);
      return parent ? [parent, target] : [target];
    }
    return [target];
  };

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

  const flushSave = (
    pageId: string,
    category: string,
    title: string,
    content: string,
    groupId?: string | null,
  ) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const cleanCat = category.trim() || 'General';
    saveNotebookPage(pageId, {
      category: cleanCat,
      ...(groupId !== undefined ? { group_id: groupId } : {}),
      title,
      content,
    });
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

  const handleAddPage = (category?: string, groupId?: string | null) => {
    addNotebookPage(category || activePage?.category || 'General', groupId ?? null);
    setActiveGroupId(null);
    setActiveSectionIndex(null);
    setSaveState('idle');
  };

  const movePageTo = (pageId: string, targetSection: string, targetGroupId: string | null) => {
    saveNotebookPage(pageId, { category: targetSection, group_id: targetGroupId });
    if (activePage?.id === pageId) {
      setDraftCategory(targetSection);
    }
  };

  const deletePage = async (pageId: string) => {
    await deleteNotebookPage(pageId);
    if (activePageId === pageId) {
      const next = pages.find((p) => p.id !== pageId);
      setActivePageId(next?.id ?? '');
    }
  };

  const deleteSection = async (sectionName: string) => {
    await deleteNotebookSection(sectionName);
    if (activeSectionIndex?.toLowerCase() === sectionName.toLowerCase()) {
      setActiveSectionIndex(null);
    }
    if (activeGroupId) {
      const g = groups.find((item) => item.id === activeGroupId);
      if (g && (g.section?.trim() || 'General').toLowerCase() === sectionName.toLowerCase()) {
        setActiveGroupId(null);
      }
    }
  };

  const createGroup = async (section: string, name: string, parentId?: string | null) => {
    await addNotebookGroup(section, name, parentId ?? null);
    // Auto-expand the parent node so user sees the newly created group immediately
    setCollapsed((prev) => ({
      ...prev,
      [`sec:${section.toLowerCase()}`]: false,
      ...(parentId ? { [`grp:${parentId}`]: false } : {}),
    }));
  };

  const updateGroup = async (
    id: string,
    patch: { section?: string; parent_id?: string | null; name?: string; sort_order?: number },
  ) => {
    await updateNotebookGroup(id, patch);
  };

  const deleteGroup = async (id: string, mode: 'promote' | 'cascade' = 'promote') => {
    await deleteNotebookGroup(id, mode);
    if (activeGroupId === id) {
      setActiveGroupId(null);
    }
  };

  const reorderGroup = async (groupId: string, direction: 'up' | 'down') => {
    await reorderNotebookGroup(groupId, direction);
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
        groups,
        activePage,
        setActivePageId,
        activeGroupId,
        setActiveGroupId,
        activeSectionIndex,
        setActiveSectionIndex,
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
        isNodeCollapsed,
        toggleNodeCollapsed,
        newCategoryMode,
        setNewCategoryMode,
        groupedPages,
        sectionsList,
        knownCategories,
        getChildGroups,
        getNotesInGroup,
        countNotesInGroup,
        countNotesInSection,
        getGroupDepth,
        getGroupPath,
        moveTargetPageId,
        setMoveTargetPageId,
        flushSave,
        handleAddPage,
        handleCategoryChange,
        handleTitleChange,
        handleContentChange,
        movePageTo,
        deletePage,
        deleteSection,
        createGroup,
        updateGroup,
        deleteGroup,
        reorderGroup,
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
    pages,
    groups,
    activePage,
    setActivePageId,
    activeGroupId,
    setActiveGroupId,
    activeSectionIndex,
    setActiveSectionIndex,
    viewMode,
    setViewMode,
    draftTitle,
    isNodeCollapsed,
    toggleNodeCollapsed,
    sectionsList,
    getChildGroups,
    getNotesInGroup,
    countNotesInGroup,
    countNotesInSection,
    getGroupDepth,
    getGroupPath,
    moveTargetPageId,
    setMoveTargetPageId,
    handleAddPage,
    movePageTo,
    deletePage,
    deleteSection,
    createGroup,
    updateGroup,
    deleteGroup,
    reorderGroup,
    brainItems,
    brainBusy,
    trackSectionInBrain,
    promotePageInBrain,
    reorderPage,
  } = useNotebook();

  const [trackMenuCategory, setTrackMenuCategory] = useState<string | null>(null);
  const [plusMenuKey, setPlusMenuKey] = useState<string | null>(null);
  const [groupMenuId, setGroupMenuId] = useState<string | null>(null);
  const [draggedPageId, setDraggedPageId] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  // Inline / modal states
  const [newSectionOpen, setNewSectionOpen] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [createGroupTarget, setCreateGroupTarget] = useState<{
    section: string;
    parentId: string | null;
  } | null>(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [renameGroupTarget, setRenameGroupTarget] = useState<NotebookGroup | null>(null);
  const [renameGroupName, setRenameGroupName] = useState('');
  const [moveGroupTarget, setMoveGroupTarget] = useState<NotebookGroup | null>(null);
  const [deleteGroupTarget, setDeleteGroupTarget] = useState<NotebookGroup | null>(null);
  const [deleteGroupMode, setDeleteGroupMode] = useState<'promote' | 'cascade'>('promote');
  const [deletePageTargetId, setDeletePageTargetId] = useState<string | null>(null);
  const [deleteSectionTarget, setDeleteSectionTarget] = useState<string | null>(null);

  // Mobile 1-level-per-screen navigation
  const [mobileNav, setMobileNav] = useState<{ section: string | null; groupId: string | null }>({
    section: null,
    groupId: null,
  });

  const handleOpenPage = (pageId: string) => {
    setActiveGroupId(null);
    setActiveSectionIndex(null);
    setActivePageId(pageId);
    if (viewMode === 'grid') setViewMode('paper');
  };

  const handleOpenGroupIndex = (groupId: string) => {
    setActiveSectionIndex(null);
    setActiveGroupId(groupId);
    if (viewMode === 'grid') setViewMode('paper');
  };

  const handleOpenSectionIndex = (section: string) => {
    setActiveGroupId(null);
    setActiveSectionIndex(section);
    if (viewMode === 'grid') setViewMode('paper');
  };

  const handleCreateSectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSectionName.trim();
    if (!clean) return;
    handleAddPage(clean, null);
    setNewSectionName('');
    setNewSectionOpen(false);
  };

  const handleCreateGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createGroupTarget) return;
    const clean = newGroupName.trim();
    if (!clean) return;
    await createGroup(createGroupTarget.section, clean, createGroupTarget.parentId);
    setNewGroupName('');
    setCreateGroupTarget(null);
  };

  const handleRenameGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameGroupTarget) return;
    const clean = renameGroupName.trim();
    if (!clean) return;
    await updateGroup(renameGroupTarget.id, { name: clean });
    setRenameGroupTarget(null);
    setRenameGroupName('');
  };

  const isDescendantOrSelf = (candidateParentId: string, movingGroupId: string): boolean => {
    if (candidateParentId === movingGroupId) return true;
    const candidate = groups.find((g) => g.id === candidateParentId);
    if (!candidate) return false;
    return candidate.parent_id ? isDescendantOrSelf(candidate.parent_id, movingGroupId) : false;
  };

  const groupHasChildren = (groupId: string) => groups.some((g) => g.parent_id === groupId);

  const renderNoteItem = (
    page: (typeof pages)[number],
    pageIndex: number,
    siblingCount: number,
    sectionBrainType?: ItemType,
    compact = false,
  ) => {
    const active = !activeGroupId && !activeSectionIndex && activePage?.id === page.id;
    const pageBrain = brainItems.find((it) => {
      const meta = readNotebookMetadata(it);
      return meta?.notebookPageId === page.id;
    });
    const pageMeta = pageBrain ? readNotebookMetadata(pageBrain) : null;
    const isStandaloneMaster = Boolean(pageBrain) && pageBrain?.parentId === null;

    return (
      <li
        key={page.id}
        draggable
        onDragStart={(e) => {
          setDraggedPageId(page.id);
          e.dataTransfer.setData('text/plain', page.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragEnd={() => {
          setDraggedPageId(null);
          setDragOverKey(null);
        }}
        className="group relative"
      >
        <div
          className={`flex w-full items-center justify-between gap-1.5 rounded-[12px] px-2.5 py-2 text-left transition-all ${
            active
              ? 'bg-[#1e1718] text-[#fffcfa] shadow-[0_4px_12px_rgba(30,23,24,0.18)]'
              : 'border border-transparent bg-[#faf8f5] text-[#2b1e20] hover:border-[#e5ddd4] hover:bg-[#f2ede7]'
          }`}
        >
          <button
            type="button"
            onClick={() => handleOpenPage(page.id)}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
          >
            <GripVertical
              className={`hidden h-3 w-3 shrink-0 cursor-grab lg:block ${
                active ? 'text-[#8e847f]' : 'text-[#c3b9af] opacity-0 group-hover:opacity-100'
              }`}
            />
            <FileText
              className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#e9dfd6]' : 'text-[#8b817c]'}`}
            />
            {pageBrain && !isStandaloneMaster && (
              <CheckCircle2
                className="h-3 w-3 shrink-0"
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
                className="shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
                style={{
                  backgroundColor: 'var(--kn-blue-soft)',
                  color: 'var(--kn-teal)',
                }}
              >
                {pageMeta.progressPercent}%
              </span>
            )}
            <span className="truncate text-[12.5px] font-medium">
              {(active ? draftTitle : page.title) || t('notebook.untitled')}
            </span>
          </button>

          <div
            className={`flex shrink-0 items-center gap-0.5 ${
              compact ? 'flex' : 'flex lg:opacity-0 lg:group-hover:opacity-100'
            } transition-opacity`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMoveTargetPageId(page.id);
              }}
              title="Pindahkan ke..."
              aria-label="Pindahkan ke..."
              className={`rounded p-1 ${
                active ? 'text-[#d4cbc3] hover:bg-white/10' : 'text-[#7c726d] hover:bg-[#e5ddd4]'
              }`}
            >
              <FolderInput className="h-3 w-3" />
            </button>
            {pageIndex > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  reorderPage(page.id, 'up');
                }}
                title="Naikkan"
                aria-label="Naikkan"
                className={`hidden rounded p-1 sm:inline-flex ${
                  active ? 'text-[#d4cbc3] hover:bg-white/10' : 'text-[#7c726d] hover:bg-[#e5ddd4]'
                }`}
              >
                <ArrowUp className="h-2.5 w-2.5" />
              </button>
            )}
            {pageIndex < siblingCount - 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  reorderPage(page.id, 'down');
                }}
                title="Turunkan"
                aria-label="Turunkan"
                className={`hidden rounded p-1 sm:inline-flex ${
                  active ? 'text-[#d4cbc3] hover:bg-white/10' : 'text-[#7c726d] hover:bg-[#e5ddd4]'
                }`}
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
                  void promotePageInBrain(page.id, sectionBrainType ?? 'learning');
                }}
                title={t('notebook.promoteMaster')}
                aria-label={t('notebook.promoteMaster')}
                className={`hidden rounded p-1 sm:inline-flex ${
                  active ? 'text-[#d4cbc3] hover:bg-white/10' : 'text-[#7c726d] hover:bg-[#e5ddd4]'
                }`}
              >
                <Pin className="h-2.5 w-2.5" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDeletePageTargetId(page.id);
              }}
              title="Hapus catatan"
              aria-label="Hapus catatan"
              className={`rounded p-1 ${
                active
                  ? 'text-[#f3a69e] hover:bg-white/10'
                  : 'text-[#a3483b] hover:bg-[#f5e3e0]'
              }`}
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      </li>
    );
  };

  const renderGroupNode = (
    group: NotebookGroup,
    section: string,
    depth: 1 | 2,
    sectionBrainType?: ItemType,
  ) => {
    const grpKey = `grp:${group.id}`;
    const isCollapsed = isNodeCollapsed(grpKey);
    const childGroups = depth === 1 ? getChildGroups(section, group.id) : [];
    const notes = getNotesInGroup(section, group.id);
    const totalCount = countNotesInGroup(group.id);
    const isActiveGroup = activeGroupId === group.id;
    const isPlusOpen = plusMenuKey === grpKey;
    const isActionOpen = groupMenuId === group.id;
    const isDragOver = dragOverKey === grpKey;

    return (
      <div key={group.id} className="space-y-1">
        <div
          onDragOver={(e) => {
            if (!draggedPageId) return;
            e.preventDefault();
            setDragOverKey(grpKey);
          }}
          onDragLeave={() => {
            if (dragOverKey === grpKey) setDragOverKey(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            const pid = draggedPageId || e.dataTransfer.getData('text/plain');
            setDragOverKey(null);
            setDraggedPageId(null);
            if (pid) movePageTo(pid, section, group.id);
          }}
          className={`group/grp relative flex items-center justify-between rounded-[10px] px-1.5 py-1 transition-colors ${
            isDragOver
              ? 'bg-[#e8dfd5] ring-1 ring-[#8b6f5c]'
              : isActiveGroup
                ? 'bg-[#ece4dc] text-[#2b1e20]'
                : 'hover:bg-[#efe9e2]'
          }`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <button
              type="button"
              onClick={() => toggleNodeCollapsed(grpKey)}
              aria-label={isCollapsed ? `Buka ${group.name}` : `Tutup ${group.name}`}
              className="rounded p-0.5 text-[#7c726d] hover:text-[#2b1e20]"
            >
              {isCollapsed ? (
                <ChevronRight className="h-3 w-3 shrink-0" />
              ) : (
                <ChevronDown className="h-3 w-3 shrink-0" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleOpenGroupIndex(group.id)}
              className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
            >
              {isCollapsed ? (
                <Folder className="h-3.5 w-3.5 shrink-0 text-[#8a6d56]" />
              ) : (
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#8a6d56]" />
              )}
              <span className="truncate text-[12.5px] font-semibold text-[#3a2d28]">
                {group.name}
              </span>
              <span className="shrink-0 rounded-full bg-[#e6dfd7] px-1.5 py-0.5 text-[10px] font-medium text-[#6f6560]">
                {totalCount}
              </span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                if (depth === 2) {
                  handleAddPage(section, group.id);
                } else {
                  setPlusMenuKey((prev) => (prev === grpKey ? null : grpKey));
                  setGroupMenuId(null);
                }
              }}
              title={depth === 2 ? `Catatan baru di ${group.name}` : `Tambah di ${group.name}`}
              aria-label={depth === 2 ? `Catatan baru di ${group.name}` : `Tambah di ${group.name}`}
              className="rounded p-1 text-[#8b817c] hover:bg-[#e2d9cf] hover:text-[#2b1e20]"
            >
              <Plus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setGroupMenuId((prev) => (prev === group.id ? null : group.id));
                setPlusMenuKey(null);
              }}
              title="Opsi grup"
              aria-label="Opsi grup"
              className="rounded p-1 text-[#8b817c] hover:bg-[#e2d9cf] hover:text-[#2b1e20]"
            >
              <MoreHorizontal className="h-3 w-3" />
            </button>
          </div>

          {isPlusOpen && depth === 1 && (
            <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-xl border border-[#dfd7ce] bg-[#fcfaf7] p-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setPlusMenuKey(null);
                  handleAddPage(section, group.id);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
              >
                <FileText className="h-3.5 w-3.5 text-[#7c726d]" />
                Catatan baru
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlusMenuKey(null);
                  setCreateGroupTarget({ section, parentId: group.id });
                  setNewGroupName('');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
              >
                <FolderPlus className="h-3.5 w-3.5 text-[#7c726d]" />
                Sub grup baru
              </button>
            </div>
          )}

          {isActionOpen && (
            <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-xl border border-[#dfd7ce] bg-[#fcfaf7] p-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setGroupMenuId(null);
                  setRenameGroupTarget(group);
                  setRenameGroupName(group.name);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#7c726d]" />
                Ganti nama
              </button>
              <button
                type="button"
                onClick={() => {
                  setGroupMenuId(null);
                  void reorderGroup(group.id, 'up');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
              >
                <ArrowUp className="h-3.5 w-3.5 text-[#7c726d]" />
                Naikkan urutan
              </button>
              <button
                type="button"
                onClick={() => {
                  setGroupMenuId(null);
                  void reorderGroup(group.id, 'down');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
              >
                <ArrowDown className="h-3.5 w-3.5 text-[#7c726d]" />
                Turunkan urutan
              </button>
              <button
                type="button"
                onClick={() => {
                  setGroupMenuId(null);
                  setMoveGroupTarget(group);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
              >
                <FolderInput className="h-3.5 w-3.5 text-[#7c726d]" />
                Pindahkan grup
              </button>
              <button
                type="button"
                onClick={() => {
                  setGroupMenuId(null);
                  setDeleteGroupMode('promote');
                  setDeleteGroupTarget(group);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#a3483b] hover:bg-[#f5e3e0]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus grup
              </button>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <div className="ml-3 space-y-1 border-l border-[#e3dbd2] pl-2.5">
            {childGroups.map((sub) => renderGroupNode(sub, section, 2, sectionBrainType))}
            {notes.length > 0 && (
              <ul className="space-y-1">
                {notes.map((p, idx) => renderNoteItem(p, idx, notes.length, sectionBrainType))}
              </ul>
            )}
            {childGroups.length === 0 && notes.length === 0 && (
              <div className="px-2 py-1 text-[11px] italic text-[#9b918c]">Kosong</div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Mobile level calculations
  const mobileCurrentGroup = mobileNav.groupId
    ? groups.find((g) => g.id === mobileNav.groupId) ?? null
    : null;
  const mobileChildGroups = mobileNav.section
    ? getChildGroups(mobileNav.section, mobileNav.groupId)
    : [];
  const mobileNotes = mobileNav.section
    ? getNotesInGroup(mobileNav.section, mobileNav.groupId)
    : [];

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
            onClick={() => setNewSectionOpen((prev) => !prev)}
            title="New section"
            aria-label="New section"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#dfd7ce] bg-[#faf8f5] text-[#5c524e] hover:bg-[#efe9e2]"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleAddPage()}
            aria-label="New page"
            title="Catatan baru"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {newSectionOpen && (
        <form onSubmit={handleCreateSectionSubmit} className="mt-2.5 flex items-center gap-1.5">
          <input
            type="text"
            autoFocus
            value={newSectionName}
            onChange={(e) => setNewSectionName(e.target.value)}
            placeholder="Nama section baru..."
            className="min-w-0 flex-1 rounded-xl border border-[#d6cdc4] bg-[#fcfaf7] px-2.5 py-1.5 text-[12px] text-[#2b1e20] outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#281c1d] px-2.5 py-1.5 text-[11px] font-semibold text-[#fffcfa]"
          >
            Buat
          </button>
        </form>
      )}

      {/* Desktop Tree Sidebar */}
      <div className="glow-scroll mt-3.5 hidden max-h-[560px] space-y-2.5 overflow-y-auto pr-1 lg:block">
        {sectionsList.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#dfd7ce] px-3.5 py-4 text-center text-[12px] text-[#8b817c]">
            Belum ada catatan. Klik + untuk membuat.
          </div>
        ) : (
          sectionsList.map((section) => {
            const secKey = `sec:${section.toLowerCase()}`;
            const isCollapsed = isNodeCollapsed(secKey);
            const rootGroups = getChildGroups(section, null);
            const directNotes = getNotesInGroup(section, null);
            const totalNotes = countNotesInSection(section);
            const isActiveSec = activeSectionIndex?.toLowerCase() === section.toLowerCase();
            const isPlusOpen = plusMenuKey === secKey;
            const isDragOver = dragOverKey === secKey;

            const sectionItem = brainItems.find((it) => {
              const meta = readNotebookMetadata(it);
              return (
                meta?.trackScope === 'section' &&
                meta.notebookCategory.toLowerCase() === section.toLowerCase() &&
                it.parentId === null
              );
            });
            const sectionMeta = sectionItem ? readNotebookMetadata(sectionItem) : null;
            const isMenuOpen = trackMenuCategory === section;

            return (
              <div key={section} className="space-y-1">
                <div
                  onDragOver={(e) => {
                    if (!draggedPageId) return;
                    e.preventDefault();
                    setDragOverKey(secKey);
                  }}
                  onDragLeave={() => {
                    if (dragOverKey === secKey) setDragOverKey(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const pid = draggedPageId || e.dataTransfer.getData('text/plain');
                    setDragOverKey(null);
                    setDraggedPageId(null);
                    if (pid) movePageTo(pid, section, null);
                  }}
                  className={`relative flex items-center justify-between rounded-xl px-1 py-1 transition-colors ${
                    isDragOver
                      ? 'bg-[#e8dfd5] ring-1 ring-[#8b6f5c]'
                      : isActiveSec
                        ? 'bg-[#ece4dc]'
                        : 'hover:bg-[#efe9e2]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleNodeCollapsed(secKey)}
                      aria-label={isCollapsed ? `Buka ${section}` : `Tutup ${section}`}
                      className="rounded p-0.5 text-[#7c726d] hover:text-[#2b1e20]"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="h-3 w-3 shrink-0" />
                      ) : (
                        <ChevronDown className="h-3 w-3 shrink-0" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenSectionIndex(section)}
                      className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#6f6560] hover:text-[#2b1e20]"
                    >
                      <span className="truncate">{section}</span>
                      <span className="rounded-full bg-[#eae3dc] px-1.5 py-0.5 text-[10px] font-medium text-[#6f6560]">
                        {totalNotes}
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
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    {!sectionItem && (
                      <button
                        type="button"
                        disabled={brainBusy}
                        onClick={() =>
                          setTrackMenuCategory((prev) => (prev === section ? null : section))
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
                      onClick={() => {
                        setPlusMenuKey((prev) => (prev === secKey ? null : secKey));
                        setGroupMenuId(null);
                      }}
                      title={`Tambah di ${section}`}
                      aria-label={`Tambah di ${section}`}
                      className="rounded-md p-1 text-[#8b817c] hover:bg-[#eae3dc] hover:text-[#2b1e20]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteSectionTarget(section)}
                      title={`Hapus section ${section}`}
                      aria-label={`Hapus section ${section}`}
                      className="rounded-md p-1 text-[#a3483b]/75 hover:bg-[#f5e3e0] hover:text-[#a3483b]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>

                  {isPlusOpen && (
                    <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-xl border border-[#dfd7ce] bg-[#fcfaf7] p-1 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setPlusMenuKey(null);
                          handleAddPage(section, null);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#7c726d]" />
                        Catatan baru
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPlusMenuKey(null);
                          setCreateGroupTarget({ section, parentId: null });
                          setNewGroupName('');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-[#2b1e20] hover:bg-[#f2ede7]"
                      >
                        <FolderPlus className="h-3.5 w-3.5 text-[#7c726d]" />
                        Grup baru
                      </button>
                    </div>
                  )}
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
                          void trackSectionInBrain(section, typeKey);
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
                  <div className="ml-2.5 space-y-1.5 border-l border-[#e3dbd2] pl-2.5">
                    {rootGroups.map((g) => renderGroupNode(g, section, 1, sectionItem?.type))}
                    {directNotes.length > 0 && (
                      <ul className="space-y-1">
                        {directNotes.map((p, idx) =>
                          renderNoteItem(p, idx, directNotes.length, sectionItem?.type),
                        )}
                      </ul>
                    )}
                    {rootGroups.length === 0 && directNotes.length === 0 && (
                      <div className="px-2 py-1 text-[11px] italic text-[#9b918c]">Kosong</div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Mobile 1-Level-Per-Screen Navigation */}
      <div className="mt-3.5 space-y-2.5 lg:hidden">
        {mobileNav.section === null ? (
          <div className="space-y-1.5">
            {sectionsList.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#dfd7ce] px-3.5 py-4 text-center text-[12px] text-[#8b817c]">
                Belum ada section.
              </div>
            ) : (
              sectionsList.map((section) => (
                <div
                  key={section}
                  className="flex items-center justify-between rounded-[14px] border border-[#e7e0d8] bg-[#faf8f5] px-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNav({ section, groupId: null });
                      handleOpenSectionIndex(section);
                    }}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                  >
                    <span className="truncate text-[13px] font-semibold uppercase tracking-wider text-[#2b1e20]">
                      {section}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#eae3dc] px-2 py-0.5 text-[11px] font-medium text-[#6f6560]">
                        {countNotesInSection(section)}
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#8b817c]" />
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteSectionTarget(section)}
                    aria-label={`Hapus section ${section}`}
                    className="ml-2 rounded-lg p-1.5 text-[#a3483b] hover:bg-[#f5e3e0]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#efe9e2] px-2.5 py-2">
              <button
                type="button"
                onClick={() => {
                  if (mobileCurrentGroup) {
                    const parentId = mobileCurrentGroup.parent_id ?? null;
                    setMobileNav({ section: mobileNav.section, groupId: parentId });
                    if (parentId) handleOpenGroupIndex(parentId);
                    else if (mobileNav.section) handleOpenSectionIndex(mobileNav.section);
                  } else {
                    setMobileNav({ section: null, groupId: null });
                  }
                }}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2b1e20]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{mobileCurrentGroup ? mobileCurrentGroup.name : mobileNav.section}</span>
              </button>
              <div className="flex items-center gap-1">
                {(!mobileCurrentGroup || getGroupDepth(mobileCurrentGroup.id) < 2) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCreateGroupTarget({
                        section: mobileNav.section!,
                        parentId: mobileNav.groupId,
                      });
                      setNewGroupName('');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d6cdc4] bg-[#fcfaf7] px-2 py-1 text-[11px] font-medium text-[#2b1e20]"
                  >
                    <FolderPlus className="h-3 w-3" />
                    <span>{mobileNav.groupId ? 'Sub grup' : 'Grup'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleAddPage(mobileNav.section!, mobileNav.groupId)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#281c1d] px-2 py-1 text-[11px] font-medium text-[#fffcfa]"
                >
                  <Plus className="h-3 w-3" />
                  <span>Catatan</span>
                </button>
              </div>
            </div>

            {mobileChildGroups.length > 0 && (
              <div className="space-y-1.5">
                {mobileChildGroups.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-[14px] border border-[#e7e0d8] bg-[#faf8f5] px-3 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMobileNav({ section: mobileNav.section, groupId: g.id });
                        handleOpenGroupIndex(g.id);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <Folder className="h-4 w-4 shrink-0 text-[#8a6d56]" />
                      <span className="truncate text-[13px] font-semibold text-[#2b1e20]">
                        {g.name}
                      </span>
                      <span className="rounded-full bg-[#eae3dc] px-1.5 py-0.5 text-[10.5px] text-[#6f6560]">
                        {countNotesInGroup(g.id)}
                      </span>
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setRenameGroupTarget(g);
                          setRenameGroupName(g.name);
                        }}
                        aria-label="Ganti nama"
                        className="rounded p-1 text-[#7c726d]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMoveGroupTarget(g)}
                        aria-label="Pindahkan grup"
                        className="rounded p-1 text-[#7c726d]"
                      >
                        <FolderInput className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteGroupMode('promote');
                          setDeleteGroupTarget(g);
                        }}
                        aria-label="Hapus grup"
                        className="rounded p-1 text-[#a3483b]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <ChevronRight className="h-4 w-4 text-[#8b817c]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {mobileNotes.length > 0 && (
              <ul className="space-y-1.5">
                {mobileNotes.map((p, idx) =>
                  renderNoteItem(p, idx, mobileNotes.length, undefined, true),
                )}
              </ul>
            )}

            {mobileChildGroups.length === 0 && mobileNotes.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#dfd7ce] px-3 py-4 text-center text-[12px] text-[#8b817c]">
                Belum ada grup atau catatan di sini.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal: Buat Grup / Sub grup */}
      {createGroupTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleCreateGroupSubmit}
            className="w-full max-w-sm rounded-2xl border border-[#e5ded6] bg-[#fcfaf7] p-5 shadow-xl"
          >
            <h3 className="text-[15px] font-bold text-[#2b1e20]">
              {createGroupTarget.parentId ? 'Buat Sub grup Baru' : 'Buat Grup Baru'}
            </h3>
            <p className="mt-1 text-[12px] text-[#7c726d]">
              Section: <span className="font-semibold">{createGroupTarget.section}</span>
            </p>
            <input
              type="text"
              autoFocus
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Nama grup..."
              className="mt-3 w-full rounded-xl border border-[#d6cdc4] bg-white px-3 py-2 text-[13px] text-[#2b1e20] outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateGroupTarget(null)}
                className="rounded-xl border border-[#dfd7ce] px-3.5 py-1.5 text-[12px] font-medium text-[#5c524e]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#281c1d] px-4 py-1.5 text-[12px] font-semibold text-[#fffcfa]"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Ganti Nama Grup */}
      {renameGroupTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleRenameGroupSubmit}
            className="w-full max-w-sm rounded-2xl border border-[#e5ded6] bg-[#fcfaf7] p-5 shadow-xl"
          >
            <h3 className="text-[15px] font-bold text-[#2b1e20]">Ganti Nama Grup</h3>
            <input
              type="text"
              autoFocus
              value={renameGroupName}
              onChange={(e) => setRenameGroupName(e.target.value)}
              className="mt-3 w-full rounded-xl border border-[#d6cdc4] bg-white px-3 py-2 text-[13px] text-[#2b1e20] outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameGroupTarget(null)}
                className="rounded-xl border border-[#dfd7ce] px-3.5 py-1.5 text-[12px] font-medium text-[#5c524e]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#281c1d] px-4 py-1.5 text-[12px] font-semibold text-[#fffcfa]"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Pindahkan Catatan ("Pindahkan ke...") */}
      {moveTargetPageId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e5ded6] bg-[#fcfaf7] p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2b1e20]">Pindahkan Catatan ke...</h3>
              <button
                type="button"
                onClick={() => setMoveTargetPageId(null)}
                className="rounded-lg p-1 text-[#7c726d] hover:bg-[#efe9e2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="glow-scroll mt-3 max-h-[320px] space-y-2 overflow-y-auto pr-1">
              {sectionsList.map((sec) => {
                const secRootGroups = getChildGroups(sec, null);
                return (
                  <div key={sec} className="space-y-1 rounded-xl border border-[#eae3dc] bg-[#f7f4f1] p-2">
                    <button
                      type="button"
                      onClick={() => {
                        movePageTo(moveTargetPageId, sec, null);
                        setMoveTargetPageId(null);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[12px] font-bold uppercase tracking-wider text-[#2b1e20] hover:bg-[#eae3dc]"
                    >
                      <span>{sec} (Langsung di Section)</span>
                    </button>
                    {secRootGroups.map((g) => {
                      const subs = getChildGroups(sec, g.id);
                      return (
                        <div key={g.id} className="ml-3 space-y-1 border-l border-[#d8cfc6] pl-2">
                          <button
                            type="button"
                            onClick={() => {
                              movePageTo(moveTargetPageId, sec, g.id);
                              setMoveTargetPageId(null);
                            }}
                            className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1 text-left text-[12.5px] font-medium text-[#2b1e20] hover:bg-[#eae3dc]"
                          >
                            <Folder className="h-3.5 w-3.5 text-[#8a6d56]" />
                            <span>{g.name}</span>
                          </button>
                          {subs.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                movePageTo(moveTargetPageId, sec, sub.id);
                                setMoveTargetPageId(null);
                              }}
                              className="ml-4 flex w-[calc(100%-1rem)] items-center gap-1.5 rounded-lg px-2 py-1 text-left text-[12px] text-[#5c524e] hover:bg-[#eae3dc]"
                            >
                              <FolderOpen className="h-3 w-3 text-[#8a6d56]" />
                              <span>{sub.name}</span>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Pindahkan Grup */}
      {moveGroupTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e5ded6] bg-[#fcfaf7] p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2b1e20]">
                Pindahkan Grup "{moveGroupTarget.name}"
              </h3>
              <button
                type="button"
                onClick={() => setMoveGroupTarget(null)}
                className="rounded-lg p-1 text-[#7c726d] hover:bg-[#efe9e2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11.5px] text-[#7c726d]">
              Maksimal 2 level grup di bawah Section.
            </p>
            <div className="glow-scroll mt-3 max-h-[300px] space-y-2 overflow-y-auto pr-1">
              {sectionsList.map((sec) => {
                const secRootGroups = getChildGroups(sec, null);
                const movingHasSub = groupHasChildren(moveGroupTarget.id);
                return (
                  <div key={sec} className="space-y-1 rounded-xl border border-[#eae3dc] bg-[#f7f4f1] p-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await updateGroup(moveGroupTarget.id, { section: sec, parent_id: null });
                        setMoveGroupTarget(null);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[12px] font-bold uppercase tracking-wider text-[#2b1e20] hover:bg-[#eae3dc]"
                    >
                      <span>{sec} (Level 1)</span>
                    </button>
                    {!movingHasSub &&
                      secRootGroups
                        .filter((g) => !isDescendantOrSelf(g.id, moveGroupTarget.id))
                        .map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={async () => {
                              await updateGroup(moveGroupTarget.id, {
                                section: sec,
                                parent_id: g.id,
                              });
                              setMoveGroupTarget(null);
                            }}
                            className="ml-3 flex w-[calc(100%-0.75rem)] items-center gap-1.5 rounded-lg px-2 py-1 text-left text-[12.5px] font-medium text-[#2b1e20] hover:bg-[#eae3dc]"
                          >
                            <Folder className="h-3.5 w-3.5 text-[#8a6d56]" />
                            <span>Di dalam: {g.name} (Level 2)</span>
                          </button>
                        ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Hapus Grup (Promote vs Cascade) */}
      {deleteGroupTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#e5ded6] bg-[#fcfaf7] p-5 shadow-xl">
            <h3 className="text-[15px] font-bold text-[#2b1e20]">
              Hapus Grup "{deleteGroupTarget.name}"?
            </h3>
            <p className="mt-1.5 text-[12px] text-[#6f6560]">
              Grup ini memiliki {countNotesInGroup(deleteGroupTarget.id)} catatan. Pilih cara
              penanganan isinya:
            </p>
            <div className="mt-3 space-y-2">
              <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-[#e5ddd4] bg-white p-2.5 text-[12.5px]">
                <input
                  type="radio"
                  name="deleteGroupMode"
                  checked={deleteGroupMode === 'promote'}
                  onChange={() => setDeleteGroupMode('promote')}
                  className="mt-0.5"
                />
                <span>
                  <strong className="block text-[#2b1e20]">
                    Naikkan isinya satu level (default)
                  </strong>
                  <span className="text-[11px] text-[#7c726d]">
                    Catatan & sub grup di dalamnya dipindahkan ke level induk.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-[#e5ddd4] bg-white p-2.5 text-[12.5px]">
                <input
                  type="radio"
                  name="deleteGroupMode"
                  checked={deleteGroupMode === 'cascade'}
                  onChange={() => setDeleteGroupMode('cascade')}
                  className="mt-0.5"
                />
                <span>
                  <strong className="block text-[#a3483b]">Hapus semuanya</strong>
                  <span className="text-[11px] text-[#7c726d]">
                    Hapus grup beserta semua sub grup dan catatan di dalamnya.
                  </span>
                </span>
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteGroupTarget(null)}
                className="rounded-xl border border-[#dfd7ce] px-3.5 py-1.5 text-[12px] font-medium text-[#5c524e]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deleteGroupTarget.id;
                  const mode = deleteGroupMode;
                  setDeleteGroupTarget(null);
                  await deleteGroup(id, mode);
                }}
                className="rounded-xl bg-[#a3483b] px-4 py-1.5 text-[12px] font-semibold text-white"
              >
                Hapus Grup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Hapus Catatan */}
      {deletePageTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#e5ded6] bg-[#fcfaf7] p-5 shadow-xl">
            <h3 className="text-[15px] font-bold text-[#2b1e20]">Hapus Catatan?</h3>
            <p className="mt-1.5 text-[12px] text-[#6f6560]">
              Catatan "
              {pages.find((p) => p.id === deletePageTargetId)?.title || t('notebook.untitled')}" akan
              dihapus permanen.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletePageTargetId(null)}
                className="rounded-xl border border-[#dfd7ce] px-3.5 py-1.5 text-[12px] font-medium text-[#5c524e]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deletePageTargetId;
                  setDeletePageTargetId(null);
                  await deletePage(id);
                }}
                className="rounded-xl bg-[#a3483b] px-4 py-1.5 text-[12px] font-semibold text-white"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Hapus Section */}
      {deleteSectionTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#e5ded6] bg-[#fcfaf7] p-5 shadow-xl">
            <h3 className="text-[15px] font-bold text-[#2b1e20]">
              Hapus Section "{deleteSectionTarget}"?
            </h3>
            <p className="mt-1.5 text-[12px] text-[#6f6560]">
              Semua grup ({getChildGroups(deleteSectionTarget, null).length}+) dan catatan (
              {countNotesInSection(deleteSectionTarget)}) di dalam section ini akan dihapus permanen.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteSectionTarget(null)}
                className="rounded-xl border border-[#dfd7ce] px-3.5 py-1.5 text-[12px] font-medium text-[#5c524e]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  const sec = deleteSectionTarget;
                  setDeleteSectionTarget(null);
                  await deleteSection(sec);
                }}
                className="rounded-xl bg-[#a3483b] px-4 py-1.5 text-[12px] font-semibold text-white"
              >
                Hapus Section
              </button>
            </div>
          </div>
        </div>
      )}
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
    groups,
    activePage,
    setActivePageId,
    activeGroupId,
    setActiveGroupId,
    activeSectionIndex,
    setActiveSectionIndex,
    viewMode,
    setViewMode,
    groupedPages,
    brainItems,
    draftCategory,
    draftTitle,
    draftContent,
    saveState,
    getChildGroups,
    getNotesInGroup,
    countNotesInGroup,
    countNotesInSection,
    getGroupPath,
    setMoveTargetPageId,
    flushSave,
    handleAddPage,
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

  // Docusaurus-style Index Overview Page for Section or Group / Sub-group
  const indexGroup = activeGroupId ? groups.find((g) => g.id === activeGroupId) ?? null : null;
  const indexSection = indexGroup ? indexGroup.section : activeSectionIndex;

  if (indexSection) {
    const indexPath = indexGroup ? getGroupPath(indexGroup.id) : [];
    const childGroups = getChildGroups(indexSection, indexGroup ? indexGroup.id : null);
    const directNotes = getNotesInGroup(indexSection, indexGroup ? indexGroup.id : null);
    const totalNotes = indexGroup
      ? countNotesInGroup(indexGroup.id)
      : countNotesInSection(indexSection);

    // Collect descendant notes for quick shortcut cards when viewing a group
    const subGroupNotes = indexGroup
      ? childGroups.flatMap((cg) =>
          getNotesInGroup(indexSection, cg.id).map((note) => ({ note, groupName: cg.name })),
        )
      : [];

    return (
      <div className="min-h-[540px] space-y-6 rounded-[20px] border border-[#e7e0d8] bg-[#fcfaf7] px-6 py-7 shadow-[0_4px_24px_rgba(40,28,29,0.05)] sm:px-10 sm:py-9">
        {/* Clickable Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#7c726d]">
          <button
            type="button"
            onClick={() => {
              setActiveGroupId(null);
              setActiveSectionIndex(indexSection);
            }}
            className={`rounded-md px-1.5 py-0.5 font-semibold uppercase tracking-wider transition-colors hover:bg-[#efe9e2] hover:text-[#2b1e20] ${
              !indexGroup ? 'text-[#2b1e20]' : ''
            }`}
          >
            {indexSection}
          </button>
          {indexPath.map((seg, idx) => (
            <span key={seg.id} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-[#b8afa9]" />
              <button
                type="button"
                onClick={() => {
                  setActiveSectionIndex(null);
                  setActiveGroupId(seg.id);
                }}
                className={`rounded-md px-1.5 py-0.5 font-medium transition-colors hover:bg-[#efe9e2] hover:text-[#2b1e20] ${
                  idx === indexPath.length - 1 ? 'font-semibold text-[#2b1e20]' : ''
                }`}
              >
                {seg.name}
              </button>
            </span>
          ))}
        </nav>

        {/* Docusaurus Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ebe4dc] pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <FolderOpen className="h-6 w-6 text-[#8a6d56]" />
              <h1 className="text-[24px] font-bold tracking-tight text-[#2b1e20]">
                {indexGroup ? indexGroup.name : indexSection}
              </h1>
            </div>
            <p className="mt-1.5 text-[13px] text-[#7c726d]">
              Ringkasan indeks & pintasan catatan ·{' '}
              <span className="font-semibold text-[#2b1e20]">{totalNotes} catatan</span>
              {childGroups.length > 0 && (
                <span> · {childGroups.length} {indexGroup ? 'sub grup' : 'grup'}</span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddPage(indexSection, indexGroup?.id ?? null)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#281c1d] px-3.5 py-2 text-[12px] font-semibold text-[#fffcfa] transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Catatan baru</span>
            </button>
            {activePage && (
              <button
                type="button"
                onClick={() => {
                  setActiveGroupId(null);
                  setActiveSectionIndex(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfd7ce] bg-[#f4efe9] px-3 py-2 text-[12px] font-medium text-[#4a413e] hover:bg-[#eae3dc]"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Kembali ke editor</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary Cards (Sub-groups / Groups representing recursive sub-note counts) */}
        {childGroups.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-[#7c726d]">
              {indexGroup ? 'Sub Grup' : 'Grup'} ({childGroups.length})
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {childGroups.map((cg) => {
                const subCount = countNotesInGroup(cg.id);
                const nestedGroups = getChildGroups(indexSection, cg.id);
                return (
                  <button
                    key={cg.id}
                    type="button"
                    onClick={() => {
                      setActiveSectionIndex(null);
                      setActiveGroupId(cg.id);
                    }}
                    className="group flex flex-col justify-between rounded-[16px] border border-[#e5ddd4] bg-[#faf8f5] p-4 text-left transition-all hover:border-[#8a6d56] hover:bg-[#f4efe9] hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#efe7dd] text-[#8a6d56]">
                          <Folder className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-[14px] font-bold text-[#2b1e20] group-hover:underline">
                            {cg.name}
                          </h3>
                          <p className="text-[11.5px] text-[#7c726d]">
                            {nestedGroups.length > 0
                              ? `${nestedGroups.length} sub grup · `
                              : ''}
                            Klik untuk buka indeks
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#281c1d] px-2.5 py-1 text-[11px] font-semibold text-[#fffcfa]">
                        {subCount} catatan
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Shortcut Note Cards */}
        <section className="space-y-3">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-[#7c726d]">
            Pintasan Catatan ({directNotes.length + subGroupNotes.length})
          </h2>
          {directNotes.length === 0 && subGroupNotes.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#dfd7ce] px-4 py-8 text-center text-[13px] text-[#8b817c]">
              Belum ada catatan di sini. Klik <strong>Catatan baru</strong> untuk mulai menulis.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {directNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    setActiveGroupId(null);
                    setActiveSectionIndex(null);
                    setActivePageId(note.id);
                  }}
                  className="flex flex-col justify-between rounded-[16px] border border-[#e5ddd4] bg-white p-4 text-left transition-all hover:border-[#2b1e20] hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#2b1e20]">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#8a6d56]" />
                        <span className="truncate">{note.title || t('notebook.untitled')}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-[#9b918c]">{note.updatedAt}</span>
                    </div>
                    {note.content && (
                      <p className="mt-2 line-clamp-2 text-[12px] text-[#7c726d]">
                        {stripHtmlToExcerpt(note.content, 110) || '📷 Lampiran gambar'}
                      </p>
                    )}
                  </div>
                </button>
              ))}
              {subGroupNotes.map(({ note, groupName }) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    setActiveGroupId(null);
                    setActiveSectionIndex(null);
                    setActivePageId(note.id);
                  }}
                  className="flex flex-col justify-between rounded-[16px] border border-[#eae3dc] bg-[#faf8f5] p-4 text-left transition-all hover:border-[#2b1e20] hover:bg-white hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#2b1e20]">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#8a6d56]" />
                        <span className="truncate">{note.title || t('notebook.untitled')}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-[#efe9e2] px-2 py-0.5 text-[10px] font-medium text-[#6f6560]">
                        {groupName}
                      </span>
                    </div>
                    {note.content && (
                      <p className="mt-2 line-clamp-2 text-[12px] text-[#7c726d]">
                        {stripHtmlToExcerpt(note.content, 110) || '📷 Lampiran gambar'}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  const activeGroupPath = activePage ? getGroupPath(activePage.group_id) : [];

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
            {/* Clickable Breadcrumb replacing Section dropdown */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[12px] text-[#7c726d]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveGroupId(null);
                    setActiveSectionIndex(draftCategory || 'General');
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#e5ddd4] bg-[#f4efe9] px-3 py-0.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#5c524e] hover:border-[#cfc5bb] hover:text-[#2b1e20]"
                >
                  <FolderOpen className="h-3 w-3" />
                  <span>{draftCategory || 'General'}</span>
                </button>
                {activeGroupPath.map((seg) => (
                  <span key={seg.id} className="inline-flex items-center gap-1">
                    <ChevronRight className="h-3.5 w-3.5 text-[#b8afa9]" />
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSectionIndex(null);
                        setActiveGroupId(seg.id);
                      }}
                      className="rounded-full border border-[#e5ddd4] bg-[#f4efe9] px-2.5 py-0.5 text-[11.5px] font-medium text-[#5c524e] hover:border-[#cfc5bb] hover:text-[#2b1e20]"
                    >
                      {seg.name}
                    </button>
                  </span>
                ))}
              </nav>

              <button
                type="button"
                onClick={() => setMoveTargetPageId(activePage.id)}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#d8cfc6] px-2.5 py-0.5 text-[11px] font-medium text-[#7c726d] hover:border-[#b5a99d] hover:text-[#2b1e20]"
              >
                <FolderInput className="h-3 w-3" />
                <span>Pindahkan ke...</span>
              </button>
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
