import { z } from "zod";

export const INVITATION_PREFIX = "/invitations";

export const INVITATION_STATUSES = ["draft", "published", "expired"] as const;
export const EVENT_TYPES = ["akad", "resepsi", "lainnya"] as const;
export const ATTENDANCE_TYPES = ["hadir", "tidak", "ragu"] as const;

export const PersonSchema = z.object({
    name: z.string().min(1).max(120),
    nickname: z.string().min(1).max(60),
    photo: z.string().max(500).default(""),
    parents: z.string().max(255).default(""),
});

export const WeddingEventSchema = z.object({
    type: z.enum(EVENT_TYPES),
    title: z.string().min(1).max(120),
    date: z.string().min(1).max(32),
    startTime: z.string().min(1).max(16),
    endTime: z.string().max(16).default(""),
    venue: z.string().min(1).max(160),
    address: z.string().min(1).max(350),
    mapUrl: z.string().max(500).default(""),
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

export const SlugParamSchema = z.object({
    slug: z
        .string()
        .min(2)
        .max(120)
        .regex(/^[a-z0-9-]+$/),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});

export const UpsertInvitationSchema = z.object({
    slug: z
        .string()
        .min(2)
        .max(120)
        .regex(/^[a-z0-9-]+$/),
    templateId: z.string().min(1).max(64).default("floral-classic"),
    status: z.enum(INVITATION_STATUSES).default("draft"),
    expiresAt: z.string().nullable().optional(),
    data: InvitationDataSchema,
    theme: ThemeTokensSchema.default({}),
});

export const CreateRsvpSchema = z.object({
    guestName: z.string().trim().min(1).max(120),
    attendance: z.enum(ATTENDANCE_TYPES),
    guestCount: z.number().int().min(1).max(20).default(1),
    message: z.string().trim().max(500).optional(),
    website: z.string().max(0).optional(), // honeypot
});

export const CreateWishSchema = z.object({
    name: z.string().trim().min(1).max(120),
    message: z.string().trim().min(2).max(500),
    website: z.string().max(0).optional(), // honeypot
});
