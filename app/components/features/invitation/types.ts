export type InvitationPerson = {
  name: string;
  nickname: string;
  photo: string;
  parents: string;
};

export type InvitationCoupleData = {
  groom: InvitationPerson;
  bride: InvitationPerson;
};

export type InvitationEventItem = {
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

export type InvitationGalleryItem = {
  url: string;
  caption?: string;
};

export type InvitationLoveStoryItem = {
  date: string;
  title: string;
  description: string;
  image?: string;
};

export type InvitationGiftAccount = {
  bank: string;
  accountNumber: string;
  accountName: string;
};

export type InvitationCoverData = {
  image: string;
  tagline: string;
};

export type InvitationCopyData = {
  opening?: string;
  closing?: string;
  quote?: string;
};

export type InvitationMusicData = {
  url: string;
  title: string;
};

export type CoverVariant = 'envelope' | 'editorial' | 'royal';
export type HeroVariant = 'classic' | 'minimal' | 'royal';
export type CoupleVariant = 'stacked' | 'split' | 'royal';
export type EventVariant = 'cards' | 'timeline' | 'royal';
export type GiftVariant = 'list' | 'royal';
export type RevealVariant = 'fade-up' | 'fade-in' | 'scale';
