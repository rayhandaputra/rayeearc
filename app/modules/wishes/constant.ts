import { z } from 'zod';

export const WISHES_API = {
  LIST: (slug: string) => `/invitations/public/${encodeURIComponent(slug)}/wishes`,
  SUBMIT: (slug: string) => `/invitations/public/${encodeURIComponent(slug)}/wishes`,
} as const;

export const CreateWishSchema = z.object({
  name: z.string().trim().min(1, 'Nama wajib diisi').max(120),
  message: z.string().trim().min(2, 'Ucapan minimal 2 karakter').max(500),
  website: z.string().max(0).optional(),
});

export type CreateWishInput = z.infer<typeof CreateWishSchema>;

export interface Wish {
  id: string;
  invitationId: string;
  name: string;
  message: string;
  isHidden: boolean;
  createdAt: string;
}

export const SEED_WISHES: Wish[] = [
  {
    id: '01JWISHSEED000000000000001',
    invitationId: '01JINVITATIONSEED000000001',
    name: 'Raka & Nadia',
    message:
      'Selamat menempuh hidup baru Anisa & Fajar! Semoga menjadi keluarga sakinah, mawaddah, warahmah.',
    isHidden: false,
    createdAt: '2026-12-02T09:15:00.000Z',
  },
  {
    id: '01JWISHSEED000000000000002',
    invitationId: '01JINVITATIONSEED000000001',
    name: 'Dimas Saputra',
    message: 'Barakallahu lakuma! Lancar sampai hari H ya, sampai ketemu di resepsi!',
    isHidden: false,
    createdAt: '2026-12-03T14:30:00.000Z',
  },
];
