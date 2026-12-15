import { z } from 'zod';

export const RSVP_API = {
  SUBMIT: (slug: string) => `/invitations/public/${encodeURIComponent(slug)}/rsvp`,
} as const;

export const ATTENDANCE_TYPES = ['hadir', 'tidak', 'ragu'] as const;
export type AttendanceType = (typeof ATTENDANCE_TYPES)[number];

export const CreateRsvpSchema = z.object({
  guestName: z.string().trim().min(1, 'Nama tamu wajib diisi').max(120),
  attendance: z.enum(ATTENDANCE_TYPES),
  guestCount: z.coerce.number().int().min(1).max(20).default(1),
  message: z.string().trim().max(500).optional(),
  website: z.string().max(0).optional(),
});

export type CreateRsvpInput = z.infer<typeof CreateRsvpSchema>;

export interface Rsvp {
  id: string;
  invitationId: string;
  guestName: string;
  attendance: AttendanceType;
  guestCount: number;
  message?: string;
  createdAt: string;
}
