import { describe, expect, it } from 'vitest';
import { SEED_INVITATION } from '~/modules/invitation/constant';
import { UpsertInvitationSchema } from '~/modules/invitation-dashboard/constant';
import { CreateRsvpSchema } from '~/modules/rsvp/constant';
import { CreateWishSchema } from '~/modules/wishes/constant';

describe('invitation module Zod schemas', () => {
  it('validates CreateRsvpSchema correctly', () => {
    const ok = CreateRsvpSchema.safeParse({
      guestName: 'Raka Pratama',
      attendance: 'hadir',
      guestCount: '2',
      message: 'InsyaAllah hadir',
      website: '',
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.guestCount).toBe(2);
    }

    const badCount = CreateRsvpSchema.safeParse({
      guestName: 'Raka',
      attendance: 'hadir',
      guestCount: 99,
    });
    expect(badCount.success).toBe(false);
  });

  it('validates CreateWishSchema correctly', () => {
    const ok = CreateWishSchema.safeParse({
      name: 'Nadia',
      message: 'Selamat berbahagia!',
    });
    expect(ok.success).toBe(true);

    const tooShort = CreateWishSchema.safeParse({
      name: 'Nadia',
      message: 'x',
    });
    expect(tooShort.success).toBe(false);
  });

  it('validates UpsertInvitationSchema slug pattern and seed invitation payload', () => {
    const ok = UpsertInvitationSchema.safeParse({
      slug: SEED_INVITATION.slug,
      templateId: SEED_INVITATION.templateId,
      status: SEED_INVITATION.status,
      expiresAt: SEED_INVITATION.expiresAt,
      data: SEED_INVITATION.data,
      theme: SEED_INVITATION.theme,
    });
    expect(ok.success).toBe(true);

    const invalidSlug = UpsertInvitationSchema.safeParse({
      slug: 'Invalid Slug!',
      templateId: 'floral-classic',
      status: 'draft',
      data: SEED_INVITATION.data,
      theme: {},
    });
    expect(invalidSlug.success).toBe(false);
  });
});
