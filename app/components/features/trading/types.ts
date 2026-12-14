export type FlowStep = {
  label: string;
  note: string;
  state: 'done' | 'active' | 'todo';
};

export type WatchlistItem = {
  id: string;
  instrument: string;
  market: string;
  trend: 'up' | 'down' | 'flat';
  profile: string;
  level: string;
  score: number;
  bias: string;
  starred: boolean;
};

export type EconEvent = {
  time: string;
  name: string;
  impact: 'Tinggi' | 'Sedang' | 'Rendah';
};

export type JournalEntry = {
  date: string;
  title: string;
  result: string;
  positive: boolean;
};

export type WeekStat = {
  label: string;
  value: string;
};
