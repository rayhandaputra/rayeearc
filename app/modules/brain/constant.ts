export type ItemStatus =
  | 'inbox'
  | 'active'
  | 'parked'
  | 'reference'
  | 'done'
  | 'archived';

export type ItemType =
  | 'note'
  | 'idea'
  | 'project'
  | 'learning'
  | 'decision'
  | 'task';

export interface BrainItem {
  id: string;
  domainId: string | null;
  parentId: string | null;
  title: string;
  summary: string | null;
  content: string | null;
  type: ItemType;
  status: ItemStatus;
  nextMicroStep: string | null;
  tags: string[];
  metadata: Record<string, unknown>;
  lastTouchedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressLogEntry {
  text: string;
  percent?: number;
  at: string;
}

export type TrackScope = 'section' | 'page';
export type ProgressMode = 'auto' | 'manual';

export interface NotebookProgressMetadata {
  source: 'glow-notebook';
  trackScope: TrackScope;
  notebookCategory: string;
  notebookPageId: string | null;
  progressPercent: number;
  progressMode: ProgressMode;
  progressLogs: ProgressLogEntry[];
  contentExcerpt?: string;
}

export interface CreateBrainItemPayload {
  title: string;
  content?: string | null;
  parentId?: string | null;
  type?: ItemType;
  status?: ItemStatus;
  nextMicroStep?: string | null;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export const AGENT_QUICK_PROMPTS = [
  'Sudah belajar apa saja saya terakhir? Udah sampai mana?',
  'Sudah sampai mana kerjaan saya?',
  'Ada ide baru yang mau diparkir',
] as const;
