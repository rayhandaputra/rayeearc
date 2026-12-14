export interface ErpNavItem {
  id: string;
  label: string;
  icon: 'users' | 'archive' | 'dropin' | 'referral' | 'loyalty';
  group?: string;
}

export interface ErpFilterTab {
  id: string;
  label: string;
  count?: number;
  dotColor?: string;
}

export interface ErpMemberRow {
  id: string;
  badgeNum: string;
  code: string;
  name: string;
  phone: string;
  packageName: string;
  packagePrice: string;
  quotaLabel: string;
  quotaType: 'unlimited' | 'sessions';
  status: 'Aktif' | 'Terlambat' | 'Di-Pause' | 'Belum Bayar';
  daysLeftLabel: string;
  payment: 'Lunas' | 'Belum Bayar';
  validDayMonth: string;
  validYear: string;
  selfRegistered?: boolean;
  needsRenewal?: boolean;
  expiringSoon?: boolean;
}

export interface ErpInitialPayload {
  workspaceName: string;
  sectionName: string;
  clockLabel: string;
  dateLabel: string;
  activeCount: number;
  presentCount: number;
  operationalHours: string;
  userName: string;
  userRole: string;
  navItems: ErpNavItem[];
  activeRate: string;
  growthRate: string;
  newMembersCount: number;
  attentionCount: number;
  totalMembers: number;
  members: ErpMemberRow[];
}
