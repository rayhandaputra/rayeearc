import { useState, type ChangeEvent } from 'react';
import { CheckCircle2, Eye, Plus, Save, Trash2, Upload } from 'lucide-react';
import { Link, useFetcher } from 'react-router';
import type {
  DashboardInvitationDataPayload,
  DashboardInvitationRecord,
  DashboardInvitationStatus,
  DashboardTemplateOption,
} from '../types';

type EditorProps = {
  invitation: DashboardInvitationRecord;
  templates: DashboardTemplateOption[];
};

type SaveResponse = {
  ok?: boolean;
  error?: string;
  invitation?: DashboardInvitationRecord;
};

async function uploadImageViaPresigned(file: File): Promise<string> {
  const res = await fetch('/api/invitations/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type || 'image/jpeg',
    }),
  });
  if (res.ok) {
    const json = (await res.json()) as {
      uploadUrl?: string;
      publicUrl?: string;
      mode?: string;
    };
    if (json.uploadUrl && json.mode === 's3') {
      await fetch(json.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      if (json.publicUrl) return json.publicUrl;
    }
  }
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

function ImageUploadButton({
  onUploaded,
  label = 'Upload',
}: {
  onUploaded: (url: string) => void;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadImageViaPresigned(file);
      if (url) onUploaded(url);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-neutral/5">
      <Upload className="h-3.5 w-3.5" />
      <span>{busy ? 'Mengunggah...' : label}</span>
      <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
    </label>
  );
}

export function InvitationEditor({ invitation, templates }: EditorProps) {
  const fetcher = useFetcher<SaveResponse>();
  const [slug, setSlug] = useState(invitation.slug);
  const [templateId, setTemplateId] = useState(invitation.templateId);
  const [status, setStatus] = useState<DashboardInvitationStatus>(invitation.status);
  const [data, setData] = useState<DashboardInvitationDataPayload>(invitation.data);
  const [accentColor, setAccentColor] = useState(invitation.theme?.accent ?? '');
  const [bgColor, setBgColor] = useState(invitation.theme?.bg ?? '');

  const isSaving = fetcher.state !== 'idle';
  const previewUrl = `/u/${encodeURIComponent(slug)}?template=${encodeURIComponent(templateId)}&to=Pratinjau%20Tamu`;

  const handleSave = () => {
    const theme = {
      ...(accentColor ? { accent: accentColor } : {}),
      ...(bgColor ? { bg: bgColor } : {}),
    };
    fetcher.submit(
      {
        intent: 'invitation-save',
        payload: JSON.stringify({
          slug,
          templateId,
          status,
          data,
          theme,
        }),
      },
      { method: 'post' },
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        {fetcher.data?.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {fetcher.data.error}
          </div>
        )}
        {fetcher.data?.ok && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Perubahan undangan berhasil disimpan.</span>
          </div>
        )}

        <section className="space-y-4 rounded-[var(--radius-base)] border border-hairline bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">Pengaturan Umum &amp; Template</h2>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-on-ink hover:opacity-90 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-muted">Slug URL</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-muted">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DashboardInvitationStatus)}
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted">Pilih Template</label>
            <div className="grid gap-3 sm:grid-cols-2">
              {templates.map((tpl) => {
                const active = tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-ink bg-elevated'
                        : 'border-hairline bg-surface hover:bg-neutral/5'
                    }`}
                  >
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.name}
                      width={56}
                      height={56}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{tpl.name}</p>
                      <p className="truncate text-[11px] text-muted">{tpl.tags.join(' · ')}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-muted">
                Override Warna Aksen (Opsional)
              </label>
              <input
                type="text"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                placeholder="Kosong = ikut template"
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-muted">
                Override Warna Latar (Opsional)
              </label>
              <input
                type="text"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                placeholder="Kosong = ikut template"
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-[var(--radius-base)] border border-hairline bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">Sampul &amp; Mempelai</h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-muted">Tagline Sampul</label>
              <input
                type="text"
                value={data.cover.tagline}
                onChange={(e) =>
                  setData({ ...data, cover: { ...data.cover, tagline: e.target.value } })
                }
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-muted">Foto Sampul</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={data.cover.image}
                  onChange={(e) =>
                    setData({ ...data, cover: { ...data.cover, image: e.target.value } })
                  }
                  className="min-w-0 flex-1 rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-foreground"
                />
                <ImageUploadButton
                  onUploaded={(url) =>
                    setData({ ...data, cover: { ...data.cover, image: url } })
                  }
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {(['bride', 'groom'] as const).map((role) => {
              const person = data.couple[role];
              const label = role === 'bride' ? 'Mempelai Wanita' : 'Mempelai Pria';
              return (
                <div key={role} className="space-y-2 rounded-xl border border-hairline bg-surface p-3.5">
                  <p className="text-xs font-semibold uppercase text-muted">{label}</p>
                  <input
                    type="text"
                    value={person.name}
                    placeholder="Nama Lengkap"
                    onChange={(e) =>
                      setData({
                        ...data,
                        couple: {
                          ...data.couple,
                          [role]: { ...person, name: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm text-foreground"
                  />
                  <input
                    type="text"
                    value={person.nickname}
                    placeholder="Panggilan"
                    onChange={(e) =>
                      setData({
                        ...data,
                        couple: {
                          ...data.couple,
                          [role]: { ...person, nickname: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm text-foreground"
                  />
                  <input
                    type="text"
                    value={person.parents}
                    placeholder="Nama Orang Tua"
                    onChange={(e) =>
                      setData({
                        ...data,
                        couple: {
                          ...data.couple,
                          [role]: { ...person, parents: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm text-foreground"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={person.photo}
                      placeholder="URL Foto"
                      onChange={(e) =>
                        setData({
                          ...data,
                          couple: {
                            ...data.couple,
                            [role]: { ...person, photo: e.target.value },
                          },
                        })
                      }
                      className="min-w-0 flex-1 rounded-lg border border-hairline bg-card px-3 py-1.5 text-xs text-foreground"
                    />
                    <ImageUploadButton
                      onUploaded={(url) =>
                        setData({
                          ...data,
                          couple: {
                            ...data.couple,
                            [role]: { ...person, photo: url },
                          },
                        })
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 rounded-[var(--radius-base)] border border-hairline bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Acara &amp; Fitur</h2>
            <button
              type="button"
              onClick={() =>
                setData({
                  ...data,
                  events: [
                    ...data.events,
                    {
                      type: 'lainnya',
                      title: 'Acara Tambahan',
                      date: '2027-02-14',
                      startTime: '15:00',
                      endTime: '17:00',
                      venue: 'Lokasi Acara',
                      address: 'Alamat lengkap',
                      mapUrl: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-hairline px-2.5 py-1 text-xs font-medium text-foreground hover:bg-neutral/5"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Acara
            </button>
          </div>

          <div className="space-y-3">
            {data.events.map((ev, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-hairline bg-surface p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={ev.title}
                    onChange={(e) => {
                      const next = [...data.events];
                      next[idx] = { ...ev, title: e.target.value };
                      setData({ ...data, events: next });
                    }}
                    className="flex-1 rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm font-medium text-foreground"
                  />
                  {data.events.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          events: data.events.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg p-1.5 text-muted hover:text-red-600"
                      aria-label="Hapus acara"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="date"
                    value={ev.date}
                    onChange={(e) => {
                      const next = [...data.events];
                      next[idx] = { ...ev, date: e.target.value };
                      setData({ ...data, events: next });
                    }}
                    className="rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs text-foreground"
                  />
                  <input
                    type="text"
                    value={ev.startTime}
                    placeholder="08:00"
                    onChange={(e) => {
                      const next = [...data.events];
                      next[idx] = { ...ev, startTime: e.target.value };
                      setData({ ...data, events: next });
                    }}
                    className="rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs text-foreground"
                  />
                  <input
                    type="text"
                    value={ev.venue}
                    placeholder="Tempat"
                    onChange={(e) => {
                      const next = [...data.events];
                      next[idx] = { ...ev, venue: e.target.value };
                      setData({ ...data, events: next });
                    }}
                    className="rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs text-foreground"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 border-t border-hairline pt-3">
            {(['rsvp', 'wishes', 'countdown', 'gift'] as const).map((feat) => (
              <label key={feat} className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={data.features[feat]}
                  onChange={(e) =>
                    setData({
                      ...data,
                      features: { ...data.features, [feat]: e.target.checked },
                    })
                  }
                  className="rounded border-hairline"
                />
                <span className="uppercase">{feat}</span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="space-y-3 lg:col-span-5">
        <div className="sticky top-6 rounded-[var(--radius-base)] border border-hairline bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground">Pratinjau Live</p>
              <p className="text-xs text-muted">Template: {templateId}</p>
            </div>
            <Link
              to={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-hairline px-3 py-1.5 text-xs font-medium text-foreground hover:bg-neutral/5"
            >
              <Eye className="h-3.5 w-3.5" />
              Buka Tab
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-hairline bg-surface">
            <iframe
              key={`${slug}-${templateId}`}
              src={previewUrl}
              title="Pratinjau Undangan"
              className="h-[640px] w-full"
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
