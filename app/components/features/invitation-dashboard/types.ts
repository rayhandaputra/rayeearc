import type { InvitationThemeTokens } from '~/builder/types';

export type DashboardInvitationStatus = 'draft' | 'published' | 'expired';

export type DashboardTemplateOption = {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  tags: string[];
  theme: Partial<InvitationThemeTokens>;
};

export type DashboardInvitationPerson = {
  name: string;
  nickname: string;
  photo: string;
  parents: string;
};

export type DashboardInvitationEvent = {
  type: 'akad' | 'resepsi' | 'lainnya';
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  address: string;
  mapUrl: string;
  lat?: number;
  lng?: number;
};

export type DashboardInvitationGalleryItem = {
  url: string;
  caption?: string;
};

export type DashboardInvitationGift = {
  bank: string;
  accountNumber: string;
  accountName: string;
};

export type DashboardInvitationDataPayload = {
  couple: {
    groom: DashboardInvitationPerson;
    bride: DashboardInvitationPerson;
  };
  events: DashboardInvitationEvent[];
  gallery: DashboardInvitationGalleryItem[];
  gifts?: DashboardInvitationGift[];
  qris?: string;
  giftAddress?: string;
  music?: {
    url: string;
    title: string;
  };
  cover: {
    image: string;
    tagline: string;
  };
  features: {
    rsvp: boolean;
    wishes: boolean;
    countdown: boolean;
    gift: boolean;
  };
  copy?: {
    opening?: string;
    closing?: string;
    quote?: string;
  };
};

export type DashboardInvitationRecord = {
  id: string;
  userId: string;
  slug: string;
  templateId: string;
  status: DashboardInvitationStatus;
  expiresAt: string | null;
  data: DashboardInvitationDataPayload;
  theme: Partial<InvitationThemeTokens>;
  createdAt: string;
  updatedAt: string;
};
