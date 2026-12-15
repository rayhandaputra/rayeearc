import { z } from 'zod';
import type { Block } from '~/builder/node';

export const INVITATION_API = {
  PUBLIC_DETAIL: (slug: string) => `/invitations/public/${encodeURIComponent(slug)}`,
  LIST: '/invitations',
  CREATE: '/invitations',
  DETAIL: (id: string) => `/invitations/${encodeURIComponent(id)}`,
  UPDATE: (id: string) => `/invitations/${encodeURIComponent(id)}`,
} as const;

export const INVITATION_STATUSES = ['draft', 'published', 'expired'] as const;
export const EVENT_TYPES = ['akad', 'resepsi', 'lainnya'] as const;

export const PersonSchema = z.object({
  name: z.string().min(1).max(120),
  nickname: z.string().min(1).max(60),
  photo: z.string().max(500).default(''),
  parents: z.string().max(255).default(''),
});

export const WeddingEventSchema = z.object({
  type: z.enum(EVENT_TYPES),
  title: z.string().min(1).max(120),
  date: z.string().min(1).max(32),
  startTime: z.string().min(1).max(16),
  endTime: z.string().max(16).default(''),
  venue: z.string().min(1).max(160),
  address: z.string().min(1).max(350),
  mapUrl: z.string().max(500).default(''),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

export const GalleryItemSchema = z.object({
  url: z.string().min(1).max(500),
  caption: z.string().max(200).optional(),
});

export const LoveStoryItemSchema = z.object({
  date: z.string().min(1).max(60),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(500),
  image: z.string().max(500).optional(),
});

export const GiftAccountSchema = z.object({
  bank: z.string().min(1).max(60),
  accountNumber: z.string().min(1).max(60),
  accountName: z.string().min(1).max(120),
});

export const InvitationDataSchema = z.object({
  couple: z.object({
    groom: PersonSchema,
    bride: PersonSchema,
  }),
  events: z.array(WeddingEventSchema).min(1),
  gallery: z.array(GalleryItemSchema).default([]),
  loveStory: z.array(LoveStoryItemSchema).optional(),
  gifts: z.array(GiftAccountSchema).optional(),
  qris: z.string().max(500).optional(),
  giftAddress: z.string().max(350).optional(),
  music: z
    .object({
      url: z.string().max(500),
      title: z.string().max(120),
    })
    .optional(),
  cover: z.object({
    image: z.string().max(500),
    tagline: z.string().min(1).max(160),
  }),
  features: z.object({
    rsvp: z.boolean(),
    wishes: z.boolean(),
    countdown: z.boolean(),
    gift: z.boolean(),
  }),
  copy: z
    .object({
      opening: z.string().max(800).optional(),
      closing: z.string().max(800).optional(),
      quote: z.string().max(800).optional(),
    })
    .optional(),
});

export const ThemeTokensSchema = z.object({
  bg: z.string().max(64).optional(),
  surface: z.string().max(64).optional(),
  surfaceMuted: z.string().max(64).optional(),
  ink: z.string().max(64).optional(),
  muted: z.string().max(64).optional(),
  accent: z.string().max(64).optional(),
  accentSoft: z.string().max(64).optional(),
  onAccent: z.string().max(64).optional(),
  border: z.string().max(64).optional(),
  radius: z.string().max(32).optional(),
  fontDisplay: z.string().max(160).optional(),
  fontBody: z.string().max(160).optional(),
});

export type Person = z.infer<typeof PersonSchema>;
export type WeddingEvent = z.infer<typeof WeddingEventSchema>;
export type GalleryItem = z.infer<typeof GalleryItemSchema>;
export type LoveStoryItem = z.infer<typeof LoveStoryItemSchema>;
export type GiftAccount = z.infer<typeof GiftAccountSchema>;
export type InvitationData = z.infer<typeof InvitationDataSchema>;
export type ThemeTokens = z.infer<typeof ThemeTokensSchema>;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export interface Invitation {
  id: string;
  userId: string;
  slug: string;
  templateId: string;
  status: InvitationStatus;
  expiresAt: string | null;
  data: InvitationData;
  theme: Partial<ThemeTokens>;
  createdAt: string;
  updatedAt: string;
}

export interface InvitationWishItem {
  id: string;
  invitationId: string;
  name: string;
  message: string;
  isHidden: boolean;
  createdAt: string;
}

export interface InvitationPageData {
  invitation: Invitation;
  guestName: string;
  wishes: InvitationWishItem[];
}

export type TemplateView = (pageData: InvitationPageData) => Block;

export const DEFAULT_INVITATION_THEME: Required<ThemeTokens> = {
  bg: 'var(--inv-bg)',
  surface: 'var(--inv-surface)',
  surfaceMuted: 'var(--inv-surface-muted)',
  ink: 'var(--inv-ink)',
  muted: 'var(--inv-muted)',
  accent: 'var(--inv-accent)',
  accentSoft: 'var(--inv-accent-soft)',
  onAccent: 'var(--inv-on-accent)',
  border: 'var(--inv-border)',
  radius: 'var(--inv-radius)',
  fontDisplay: 'var(--inv-font-display)',
  fontBody: 'var(--inv-font-body)',
};

export const SEED_INVITATION: Invitation = {
  id: '01JINVITATIONSEED000000001',
  userId: '01JUSERSEED000000000000001',
  slug: 'anisa-fajar',
  templateId: 'floral-classic',
  status: 'published',
  expiresAt: '2027-12-31T23:59:59.000Z',
  createdAt: '2026-12-01T08:00:00.000Z',
  updatedAt: '2026-12-01T08:00:00.000Z',
  theme: {},
  data: {
    couple: {
      groom: {
        name: 'Fajar Pratama',
        nickname: 'Fajar',
        photo:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=640&q=80',
        parents: 'Putra Bapak Hendra Wijaya & Ibu Ratna Sari',
      },
      bride: {
        name: 'Anisa Rahmawati',
        nickname: 'Anisa',
        photo:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=640&q=80',
        parents: 'Putri Bapak Budi Santoso & Ibu Dewi Lestari',
      },
    },
    events: [
      {
        type: 'akad',
        title: 'Akad Nikah',
        date: '2027-02-14',
        startTime: '08:00',
        endTime: '10:00',
        venue: 'Masjid Agung Al-Azhar',
        address: 'Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan',
        mapUrl: 'https://maps.google.com/?q=-6.2351,106.7991',
        lat: -6.2351,
        lng: 106.7991,
      },
      {
        type: 'resepsi',
        title: 'Resepsi Pernikahan',
        date: '2027-02-14',
        startTime: '11:30',
        endTime: '14:00',
        venue: 'Pendopo Kemang',
        address: 'Jl. Kemang Selatan No. 12, Jakarta Selatan',
        mapUrl: 'https://maps.google.com/?q=-6.2712,106.8147',
        lat: -6.2712,
        lng: 106.8147,
      },
    ],
    gallery: [
      {
        url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
        caption: 'Sesi pre-wedding di Taman Menteng',
      },
      {
        url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
        caption: 'Langkah awal menuju hari bahagia',
      },
      {
        url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
        caption: 'Cerita senja bersama keluarga',
      },
    ],
    loveStory: [
      {
        date: '2023-05-12',
        title: 'Pertemuan Pertama',
        description: 'Bertemu di proyek desain komunitas dan mulai sering berdiskusi.',
      },
      {
        date: '2025-11-20',
        title: 'Lamaran',
        description: 'Mengikat niat baik bersama kedua keluarga di Jakarta.',
      },
    ],
    gifts: [
      {
        bank: 'BCA',
        accountNumber: '1234567890',
        accountName: 'Anisa Rahmawati',
      },
      {
        bank: 'Mandiri',
        accountNumber: '9876543210',
        accountName: 'Fajar Pratama',
      },
    ],
    giftAddress: 'Jl. Melati No. 18, Kebayoran Baru, Jakarta Selatan',
    music: {
      url: '',
      title: 'Until I Found You (Instrumental)',
    },
    cover: {
      image:
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1080&q=80',
      tagline: 'The Wedding of Anisa & Fajar',
    },
    features: {
      rsvp: true,
      wishes: true,
      countdown: true,
      gift: true,
    },
    copy: {
      opening:
        'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.',
      closing:
        'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
      quote:
        'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya.',
    },
  },
};
