import { brainApi } from './api';
import type {
  BrainItem,
  ItemType,
  NotebookProgressMetadata,
  ProgressLogEntry,
  ProgressMode,
} from './constant';

export interface NotebookPageSnapshot {
  id: string;
  category: string;
  title: string;
  content: string;
}

const NOTEBOOK_TAG = 'glow-notebook';

export function stripHtmlToExcerpt(raw: string, maxLen = 500): string {
  if (!raw) return '';
  const withoutImages = raw.replace(/!\[[^\]]*\]\([^)]+\)/g, ' ');
  const withoutTags = withoutImages
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"');

  const normalized = withoutTags
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .trim();

  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function isNotebookBrainItem(item: BrainItem): boolean {
  return item.metadata?.source === 'glow-notebook';
}

export function readNotebookMetadata(
  item: BrainItem,
): NotebookProgressMetadata | null {
  if (!isNotebookBrainItem(item)) return null;
  const meta = item.metadata as Partial<NotebookProgressMetadata>;
  const rawLogs = Array.isArray(meta.progressLogs) ? meta.progressLogs : [];
  const progressLogs: ProgressLogEntry[] = rawLogs.filter(
    (entry): entry is ProgressLogEntry =>
      Boolean(entry) &&
      typeof entry.text === 'string' &&
      typeof entry.at === 'string',
  );

  return {
    source: 'glow-notebook',
    trackScope: meta.trackScope === 'page' ? 'page' : 'section',
    notebookCategory:
      typeof meta.notebookCategory === 'string' && meta.notebookCategory.trim()
        ? meta.notebookCategory
        : 'General',
    notebookPageId:
      typeof meta.notebookPageId === 'string' ? meta.notebookPageId : null,
    progressPercent: clampPercent(
      typeof meta.progressPercent === 'number'
        ? meta.progressPercent
        : item.status === 'done'
          ? 100
          : 0,
    ),
    progressMode: meta.progressMode === 'manual' ? 'manual' : 'auto',
    progressLogs,
    contentExcerpt:
      typeof meta.contentExcerpt === 'string' ? meta.contentExcerpt : undefined,
  };
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function computeSectionProgress(
  children: BrainItem[],
  manualPercent?: number,
  mode: ProgressMode = 'auto',
): number {
  if (mode === 'manual' && typeof manualPercent === 'number') {
    return clampPercent(manualPercent);
  }
  if (children.length === 0) {
    return clampPercent(manualPercent ?? 0);
  }
  const doneCount = children.filter((c) => c.status === 'done').length;
  return clampPercent((doneCount / children.length) * 100);
}

export function formatNextMicroStepWithPercent(
  percent: number,
  statement?: string | null,
): string {
  const cleanPercent = clampPercent(percent);
  const cleanStatement = statement?.trim();
  if (!cleanStatement) {
    return `[${cleanPercent}%] Belum ada catatan progress`;
  }
  const stripped = cleanStatement.replace(/^\[\d{1,3}%\]\s*/, '').trim();
  return `[${cleanPercent}%] ${stripped}`;
}

export function buildBrainContent(params: {
  category: string;
  scope: 'section' | 'page';
  progressPercent: number;
  progressLogs: ProgressLogEntry[];
  excerpt?: string;
  childTitles?: string[];
}): string {
  const lines: string[] = [
    `[Glow Notebook • ${params.scope === 'section' ? 'Section' : 'Page'}: ${params.category}]`,
    `Progress: ${clampPercent(params.progressPercent)}%`,
  ];

  if (params.childTitles && params.childTitles.length > 0) {
    lines.push(`Halaman: ${params.childTitles.join(', ')}`);
  }

  if (params.progressLogs.length > 0) {
    lines.push('', 'Catatan Progress Terbaru:');
    for (const log of params.progressLogs.slice(0, 5)) {
      const pct = typeof log.percent === 'number' ? ` (${log.percent}%)` : '';
      lines.push(`- ${log.text}${pct}`);
    }
  }

  if (params.excerpt) {
    lines.push('', 'Ringkasan Isi Catatan:', params.excerpt);
  }

  return lines.join('\n');
}

function buildTags(category: string, type: ItemType): string[] {
  const cleanCat = category.trim().toLowerCase().replace(/\s+/g, '-');
  return Array.from(new Set([NOTEBOOK_TAG, type, cleanCat].filter(Boolean)));
}

export async function activateSectionTracking(params: {
  category: string;
  pages: NotebookPageSnapshot[];
  type: ItemType;
  existingItems: BrainItem[];
}): Promise<BrainItem[]> {
  const cleanCategory = params.category.trim() || 'General';
  const existingParent = params.existingItems.find((item) => {
    const meta = readNotebookMetadata(item);
    return (
      meta?.trackScope === 'section' &&
      meta.notebookCategory.toLowerCase() === cleanCategory.toLowerCase() &&
      item.parentId === null
    );
  });

  if (existingParent) {
    if (existingParent.status !== 'active') {
      const updated = await brainApi.updateItem(existingParent.id, {
        status: 'active',
        type: params.type,
      });
      return [updated];
    }
    return [existingParent];
  }

  const parentMeta: NotebookProgressMetadata = {
    source: 'glow-notebook',
    trackScope: 'section',
    notebookCategory: cleanCategory,
    notebookPageId: null,
    progressPercent: 0,
    progressMode: 'auto',
    progressLogs: [],
  };

  const parent = await brainApi.createItem({
    title: cleanCategory,
    type: params.type,
    status: 'active',
    parentId: null,
    nextMicroStep: formatNextMicroStepWithPercent(0, 'Mulai tracking section'),
    content: buildBrainContent({
      category: cleanCategory,
      scope: 'section',
      progressPercent: 0,
      progressLogs: [],
      childTitles: params.pages.map((p) => p.title || 'Untitled'),
    }),
    tags: buildTags(cleanCategory, params.type),
    metadata: parentMeta as unknown as Record<string, unknown>,
  });

  const createdChildren: BrainItem[] = [];
  for (const page of params.pages) {
    const alreadyStandalone = params.existingItems.some((item) => {
      const meta = readNotebookMetadata(item);
      return meta?.notebookPageId === page.id;
    });
    if (alreadyStandalone) continue;

    const excerpt = stripHtmlToExcerpt(page.content);
    const childMeta: NotebookProgressMetadata = {
      source: 'glow-notebook',
      trackScope: 'page',
      notebookCategory: cleanCategory,
      notebookPageId: page.id,
      progressPercent: 0,
      progressMode: 'auto',
      progressLogs: [],
      contentExcerpt: excerpt,
    };

    const child = await brainApi.createItem({
      title: page.title.trim() || 'Untitled',
      type: params.type,
      status: 'active',
      parentId: parent.id,
      nextMicroStep: formatNextMicroStepWithPercent(0, 'Belum selesai'),
      content: buildBrainContent({
        category: cleanCategory,
        scope: 'page',
        progressPercent: 0,
        progressLogs: [],
        excerpt,
      }),
      tags: buildTags(cleanCategory, params.type),
      metadata: childMeta as unknown as Record<string, unknown>,
    });
    createdChildren.push(child);
  }

  return [parent, ...createdChildren];
}

export async function promotePageAsMaster(params: {
  page: NotebookPageSnapshot;
  type: ItemType;
  existingItems: BrainItem[];
}): Promise<BrainItem> {
  const existing = params.existingItems.find((item) => {
    const meta = readNotebookMetadata(item);
    return meta?.notebookPageId === params.page.id;
  });

  const cleanCategory = params.page.category.trim() || 'General';
  const excerpt = stripHtmlToExcerpt(params.page.content);

  if (existing) {
    const prevMeta = readNotebookMetadata(existing);
    const nextPercent =
      prevMeta?.progressPercent ?? (existing.status === 'done' ? 100 : 0);
    const nextMeta: NotebookProgressMetadata = {
      source: 'glow-notebook',
      trackScope: 'page',
      notebookCategory: cleanCategory,
      notebookPageId: params.page.id,
      progressPercent: nextPercent,
      progressMode: 'manual',
      progressLogs: prevMeta?.progressLogs ?? [],
      contentExcerpt: excerpt,
    };

    return brainApi.updateItem(existing.id, {
      parentId: null,
      status: nextPercent >= 100 ? 'done' : 'active',
      type: params.type,
      title: params.page.title.trim() || 'Untitled',
      nextMicroStep: formatNextMicroStepWithPercent(
        nextPercent,
        prevMeta?.progressLogs[0]?.text ?? existing.nextMicroStep,
      ),
      content: buildBrainContent({
        category: cleanCategory,
        scope: 'page',
        progressPercent: nextPercent,
        progressLogs: prevMeta?.progressLogs ?? [],
        excerpt,
      }),
      tags: buildTags(cleanCategory, params.type),
      metadata: nextMeta as unknown as Record<string, unknown>,
    });
  }

  const meta: NotebookProgressMetadata = {
    source: 'glow-notebook',
    trackScope: 'page',
    notebookCategory: cleanCategory,
    notebookPageId: params.page.id,
    progressPercent: 0,
    progressMode: 'manual',
    progressLogs: [],
    contentExcerpt: excerpt,
  };

  return brainApi.createItem({
    title: params.page.title.trim() || 'Untitled',
    type: params.type,
    status: 'active',
    parentId: null,
    nextMicroStep: formatNextMicroStepWithPercent(0, 'Mulai tracking halaman'),
    content: buildBrainContent({
      category: cleanCategory,
      scope: 'page',
      progressPercent: 0,
      progressLogs: [],
      excerpt,
    }),
    tags: buildTags(cleanCategory, params.type),
    metadata: meta as unknown as Record<string, unknown>,
  });
}

export async function syncNotebookPageToBrain(params: {
  page: NotebookPageSnapshot;
  existingItems: BrainItem[];
}): Promise<BrainItem | null> {
  const cleanCategory = params.page.category.trim() || 'General';
  const excerpt = stripHtmlToExcerpt(params.page.content);

  const pageItem = params.existingItems.find((item) => {
    const meta = readNotebookMetadata(item);
    return meta?.notebookPageId === params.page.id;
  });

  if (pageItem) {
    const meta = readNotebookMetadata(pageItem);
    if (!meta) return null;
    const nextMeta: NotebookProgressMetadata = {
      ...meta,
      notebookCategory: cleanCategory,
      contentExcerpt: excerpt,
    };

    return brainApi.updateItem(pageItem.id, {
      title: params.page.title.trim() || 'Untitled',
      content: buildBrainContent({
        category: cleanCategory,
        scope: 'page',
        progressPercent: meta.progressPercent,
        progressLogs: meta.progressLogs,
        excerpt,
      }),
      metadata: nextMeta as unknown as Record<string, unknown>,
    });
  }

  const parentSection = params.existingItems.find((item) => {
    const meta = readNotebookMetadata(item);
    return (
      meta?.trackScope === 'section' &&
      meta.notebookCategory.toLowerCase() === cleanCategory.toLowerCase() &&
      item.parentId === null
    );
  });

  if (!parentSection) return null;

  const childMeta: NotebookProgressMetadata = {
    source: 'glow-notebook',
    trackScope: 'page',
    notebookCategory: cleanCategory,
    notebookPageId: params.page.id,
    progressPercent: 0,
    progressMode: 'auto',
    progressLogs: [],
    contentExcerpt: excerpt,
  };

  return brainApi.createItem({
    title: params.page.title.trim() || 'Untitled',
    type: parentSection.type,
    status: 'active',
    parentId: parentSection.id,
    nextMicroStep: formatNextMicroStepWithPercent(0, 'Belum selesai'),
    content: buildBrainContent({
      category: cleanCategory,
      scope: 'page',
      progressPercent: 0,
      progressLogs: [],
      excerpt,
    }),
    tags: buildTags(cleanCategory, parentSection.type),
    metadata: childMeta as unknown as Record<string, unknown>,
  });
}

export async function logProgressStatement(params: {
  item: BrainItem;
  statement?: string;
  nextPercent?: number;
  children?: BrainItem[];
}): Promise<BrainItem> {
  const meta = readNotebookMetadata(params.item);
  const cleanStatement = params.statement?.trim() ?? '';
  const hasExplicitPercent = typeof params.nextPercent === 'number';

  const resolvedMode: ProgressMode = hasExplicitPercent
    ? 'manual'
    : meta?.progressMode ?? 'auto';
  const resolvedPercent = hasExplicitPercent
    ? clampPercent(params.nextPercent!)
    : computeSectionProgress(
        params.children ?? [],
        meta?.progressPercent ?? 0,
        resolvedMode,
      );

  const prevLogs = meta?.progressLogs ?? [];
  const nextLogs: ProgressLogEntry[] = cleanStatement
    ? [
        {
          text: cleanStatement,
          percent: resolvedPercent,
          at: new Date().toISOString(),
        },
        ...prevLogs,
      ].slice(0, 20)
    : prevLogs;

  const nextStatus =
    resolvedPercent >= 100
      ? 'done'
      : params.item.status === 'done'
        ? 'active'
        : params.item.status === 'inbox'
          ? 'active'
          : params.item.status;

  const nextMicroStep = formatNextMicroStepWithPercent(
    resolvedPercent,
    cleanStatement || nextLogs[0]?.text || params.item.nextMicroStep,
  );

  const nextMeta: NotebookProgressMetadata = {
    source: 'glow-notebook',
    trackScope: meta?.trackScope ?? (params.item.parentId ? 'page' : 'section'),
    notebookCategory: meta?.notebookCategory ?? params.item.title,
    notebookPageId: meta?.notebookPageId ?? null,
    progressPercent: resolvedPercent,
    progressMode: resolvedMode,
    progressLogs: nextLogs,
    contentExcerpt: meta?.contentExcerpt,
  };

  return brainApi.updateItem(params.item.id, {
    status: nextStatus,
    nextMicroStep,
    content: buildBrainContent({
      category: nextMeta.notebookCategory,
      scope: nextMeta.trackScope,
      progressPercent: resolvedPercent,
      progressLogs: nextLogs,
      excerpt: nextMeta.contentExcerpt,
      childTitles: params.children?.map((c) => c.title),
    }),
    metadata: nextMeta as unknown as Record<string, unknown>,
  });
}

export async function toggleChildPageDone(params: {
  child: BrainItem;
  parent: BrainItem;
  siblings: BrainItem[];
}): Promise<{ updatedChild: BrainItem; updatedParent: BrainItem }> {
  const nextChildStatus = params.child.status === 'done' ? 'active' : 'done';
  const nextChildPercent = nextChildStatus === 'done' ? 100 : 0;
  const childMeta = readNotebookMetadata(params.child);

  const updatedChildMeta: NotebookProgressMetadata = {
    source: 'glow-notebook',
    trackScope: 'page',
    notebookCategory: childMeta?.notebookCategory ?? params.parent.title,
    notebookPageId: childMeta?.notebookPageId ?? null,
    progressPercent: nextChildPercent,
    progressMode: 'auto',
    progressLogs: childMeta?.progressLogs ?? [],
    contentExcerpt: childMeta?.contentExcerpt,
  };

  const updatedChild = await brainApi.updateItem(params.child.id, {
    status: nextChildStatus,
    nextMicroStep: formatNextMicroStepWithPercent(
      nextChildPercent,
      nextChildStatus === 'done' ? 'Selesai' : 'Sedang dipelajari',
    ),
    metadata: updatedChildMeta as unknown as Record<string, unknown>,
  });

  const nextSiblings = params.siblings.map((s) =>
    s.id === updatedChild.id ? updatedChild : s,
  );
  const parentMeta = readNotebookMetadata(params.parent);
  const nextParentPercent = computeSectionProgress(
    nextSiblings,
    parentMeta?.progressPercent,
    'auto',
  );

  const updatedParent = await logProgressStatement({
    item: {
      ...params.parent,
      metadata: {
        ...(params.parent.metadata ?? {}),
        progressMode: 'auto',
      },
    },
    nextPercent: nextParentPercent,
    children: nextSiblings,
  });

  return { updatedChild, updatedParent };
}

export async function unsyncNotebookTracking(params: {
  target: BrainItem;
  allItems: BrainItem[];
}): Promise<string[]> {
  const removedIds = [
    params.target.id,
    ...params.allItems
      .filter((it) => it.parentId === params.target.id)
      .map((it) => it.id),
  ];

  await brainApi.deleteItem(params.target.id);
  return removedIds;
}
