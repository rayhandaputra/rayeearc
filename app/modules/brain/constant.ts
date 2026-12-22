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

export interface CreateBrainItemPayload {
  title: string;
  content?: string | null;
  type?: ItemType;
  status?: ItemStatus;
  nextMicroStep?: string | null;
}

export const AGENT_QUICK_PROMPTS = [
  'Sudah sampai mana kerjaan saya?',
  'Ada ide baru yang mau diparkir',
] as const;
