-- RayeeArc Digital Wedding Invitation PostgreSQL Schema
-- Standard columns on every table: id, created_on, modified_on, deleted, checksum

BEGIN;

-- 1. invitations
CREATE TABLE IF NOT EXISTS invitations (
    id          VARCHAR(26) PRIMARY KEY,
    created_on  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted     BOOLEAN NOT NULL DEFAULT FALSE,
    checksum    VARCHAR(64) NOT NULL,
    user_id     VARCHAR(26) NOT NULL,
    slug        VARCHAR(120) NOT NULL,
    template_id VARCHAR(64) NOT NULL DEFAULT 'floral-classic',
    status      VARCHAR(16) NOT NULL DEFAULT 'draft',
    expires_at  TIMESTAMPTZ NULL,
    data        JSONB NOT NULL DEFAULT '{}'::jsonb,
    theme       JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_invitations_slug
    ON invitations (slug) WHERE deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_invitations_user_id
    ON invitations (user_id, created_on DESC) WHERE deleted = FALSE;

-- 2. invitation_rsvps
CREATE TABLE IF NOT EXISTS invitation_rsvps (
    id            VARCHAR(26) PRIMARY KEY,
    created_on    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted       BOOLEAN NOT NULL DEFAULT FALSE,
    checksum      VARCHAR(64) NOT NULL,
    invitation_id VARCHAR(26) NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    guest_name    VARCHAR(120) NOT NULL,
    attendance    VARCHAR(16) NOT NULL DEFAULT 'hadir',
    guest_count   SMALLINT NOT NULL DEFAULT 1,
    message       TEXT NULL
);
CREATE INDEX IF NOT EXISTS idx_invitation_rsvps_inv_id
    ON invitation_rsvps (invitation_id, created_on DESC) WHERE deleted = FALSE;

-- 3. invitation_wishes
CREATE TABLE IF NOT EXISTS invitation_wishes (
    id            VARCHAR(26) PRIMARY KEY,
    created_on    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    modified_on   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted       BOOLEAN NOT NULL DEFAULT FALSE,
    checksum      VARCHAR(64) NOT NULL,
    invitation_id VARCHAR(26) NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    name          VARCHAR(120) NOT NULL,
    message       TEXT NOT NULL,
    is_hidden     BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_invitation_wishes_inv_id
    ON invitation_wishes (invitation_id, created_on DESC) WHERE deleted = FALSE;

-- Seed 1 sample invitation (anisa-fajar)
INSERT INTO invitations (
    id, checksum, user_id, slug, template_id, status, expires_at, data, theme
) VALUES (
    '01JINVITATIONSEED000000001',
    'seed-checksum-anisa-fajar',
    '01JUSERSEED000000000000001',
    'anisa-fajar',
    'floral-classic',
    'published',
    NOW() + INTERVAL '365 days',
    '{
      "couple": {
        "groom": {
          "name": "Fajar Pratama",
          "nickname": "Fajar",
          "photo": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=640&q=80",
          "parents": "Putra Bapak Hendra Wijaya & Ibu Ratna Sari"
        },
        "bride": {
          "name": "Anisa Rahmawati",
          "nickname": "Anisa",
          "photo": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=640&q=80",
          "parents": "Putri Bapak Budi Santoso & Ibu Dewi Lestari"
        }
      },
      "events": [
        {
          "type": "akad",
          "title": "Akad Nikah",
          "date": "2027-02-14",
          "startTime": "08:00",
          "endTime": "10:00",
          "venue": "Masjid Agung Al-Azhar",
          "address": "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan",
          "mapUrl": "https://maps.google.com/?q=-6.2351,106.7991",
          "lat": -6.2351,
          "lng": 106.7991
        },
        {
          "type": "resepsi",
          "title": "Resepsi Pernikahan",
          "date": "2027-02-14",
          "startTime": "11:30",
          "endTime": "14:00",
          "venue": "Pendopo Kemang",
          "address": "Jl. Kemang Selatan No. 12, Jakarta Selatan",
          "mapUrl": "https://maps.google.com/?q=-6.2712,106.8147",
          "lat": -6.2712,
          "lng": 106.8147
        }
      ],
      "gallery": [
        {
          "url": "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
          "caption": "Sesi pre-wedding di Taman Menteng"
        },
        {
          "url": "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
          "caption": "Langkah awal menuju hari bahagia"
        },
        {
          "url": "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
          "caption": "Cerita senja bersama keluarga"
        }
      ],
      "loveStory": [
        {
          "date": "2023-05-12",
          "title": "Pertemuan Pertama",
          "description": "Bertemu di proyek desain komunitas dan mulai sering berdiskusi."
        },
        {
          "date": "2025-11-20",
          "title": "Lamaran",
          "description": "Mengikat niat baik bersama kedua keluarga di Jakarta."
        }
      ],
      "gifts": [
        {
          "bank": "BCA",
          "accountNumber": "1234567890",
          "accountName": "Anisa Rahmawati"
        },
        {
          "bank": "Mandiri",
          "accountNumber": "9876543210",
          "accountName": "Fajar Pratama"
        }
      ],
      "giftAddress": "Jl. Melati No. 18, Kebayoran Baru, Jakarta Selatan",
      "music": {
        "url": "",
        "title": "Until I Found You (Instrumental)"
      },
      "cover": {
        "image": "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1080&q=80",
        "tagline": "The Wedding of Anisa & Fajar"
      },
      "features": {
        "rsvp": true,
        "wishes": true,
        "countdown": true,
        "gift": true
      },
      "copy": {
        "opening": "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.",
        "closing": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
        "quote": "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya."
      }
    }'::jsonb,
    '{
      "accent": "#8c5a4f",
      "accentSoft": "#f5ebe6",
      "surface": "#fffcfa",
      "bg": "#f6efe9"
    }'::jsonb
) ON CONFLICT (id) DO NOTHING;

INSERT INTO invitation_wishes (
    id, checksum, invitation_id, name, message, is_hidden
) VALUES
(
    '01JWISHSEED000000000000001',
    'seed-checksum-wish-1',
    '01JINVITATIONSEED000000001',
    'Raka & Nadia',
    'Selamat menempuh hidup baru Anisa & Fajar! Semoga menjadi keluarga sakinah, mawaddah, warahmah.',
    FALSE
),
(
    '01JWISHSEED000000000000002',
    'seed-checksum-wish-2',
    '01JINVITATIONSEED000000001',
    'Dimas Saputra',
    'Barakallahu lakuma! Lancar sampai hari H ya, sampai ketemu di resepsi!',
    FALSE
) ON CONFLICT (id) DO NOTHING;

COMMIT;
