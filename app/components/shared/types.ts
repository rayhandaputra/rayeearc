export type StatStripCard = {
  label: string;
  value: string;
  note?: string;
  trend?: 'up' | 'down';
  progress?: number;
  highlight?: boolean;
};

export type ChecklistRow = {
  text: string;
  checked: boolean;
};

export type WaitingRow = {
  title: string;
  who: string;
};

export type BriefMetric = {
  label: string;
  done: number;
  total: number;
  color: string;
};

export type CalendarMonth = {
  label: string;
  firstWeekday: number;
  days: number;
  today: number;
};
