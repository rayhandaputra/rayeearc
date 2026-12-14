import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import {
  Bell,
  Check,
  ChevronDown,
  CornerDownLeft,
  HelpCircle,
  ListChecks,
  Mic,
  PanelRight,
  Plus,
  Send,
  X,
} from 'lucide-react';

type AiChatModalProps = {
  open: boolean;
  onClose: () => void;
};

type Proposal = {
  id: string;
  action: string;
  domain: string;
  title: string;
  lines: string[];
  note: string;
};

const CONTEXT_BY_PATH: Record<string, string> = {
  '/': 'Overview',
  '/work': 'Pekerjaan',
  '/worship': 'Ibadah',
  '/finance': 'Keuangan',
  '/trading': 'Trading',
  '/orders': 'Pesanan',
};

const QUICK_COMMANDS = ['/tugas', '/catat', '/ingatkan', '/ringkas', '/bias', '/doa'];

const SUGGESTIONS = [
  { icon: Plus, title: 'Catat pengeluaran', text: '"makan siang 35rb dompet"' },
  { icon: ListChecks, title: 'Ringkas hari ini', text: 'Tugas, badan, dan uang dalam satu rangkuman' },
  { icon: Bell, title: 'Atur pengingat', text: '"ingatkan besok jam 10 meeting tim"' },
  { icon: HelpCircle, title: 'Kenapa boros?', text: 'Bandingkan kategori bulan ini dengan bulan lalu' },
];

const LOG_LINES = [
  '✓ Memahami perintah: 2 aksi',
  '✓ Membaca Keuangan: akun dan kategori',
  '✓ Membaca Kalender: besok, 4 Des',
  '• Menyiapkan aksi untuk disetujui…',
];

const PROPOSALS: Proposal[] = [
  {
    id: 'p1',
    action: 'Tulis',
    domain: 'Keuangan',
    title: 'Catat pengeluaran',
    lines: ['Rp 35.000 · Dompet tunai · kategori Makan · hari ini'],
    note: 'Anggaran Makan terpakai 62% setelah ini',
  },
  {
    id: 'p2',
    action: 'Tulis',
    domain: 'Kalender',
    title: 'Buat pengingat',
    lines: ['Jumat, 4 Des 2026 · 10.00 · Meeting tim'],
    note: 'Muncul di daftar pengingat per jam',
  },
];

const FOLLOW_UPS = ['Lihat transaksi ini', 'Tambah pengeluaran lain', 'Ringkas hari ini'];

const SUMMARY_TEXT =
  'Dua aksi siap. Setelah disetujui, sisa anggaran Makan menjadi Rp 2.405.000 dan pengingat tampil di daftar jam 10.00 halaman Hari ini.';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 19) return 'Selamat sore';
  return 'Selamat malam';
}

export function AiChatModal({ open, onClose }: AiChatModalProps) {
  const location = useLocation();
  const [docked, setDocked] = useState(false);
  const [view, setView] = useState<'idle' | 'working'>('idle');
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState('');
  const [approved, setApproved] = useState<Record<string, boolean>>({});
  const [rejected, setRejected] = useState<Record<string, boolean>>({});

  const context = CONTEXT_BY_PATH[location.pathname] ?? 'Halaman ini';
  const pending = PROPOSALS.filter((p) => !approved[p.id] && !rejected[p.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setView('idle');
      setDocked(false);
      setDraft('');
      setSent('');
      setApproved({});
      setRejected({});
    }
  }, [open]);

  if (!open) return null;

  const send = () => {
    if (!draft.trim()) return;
    setSent(draft.trim());
    setDraft('');
    setView('working');
  };

  const backToIdle = () => {
    setView('idle');
    setApproved({});
    setRejected({});
    setSent('');
  };

  const approveAll = () => {
    setApproved(Object.fromEntries(PROPOSALS.map((p) => [p.id, true])));
  };

  const panelClass = docked
    ? 'relative flex h-full w-full flex-col overflow-hidden rounded-l-2xl border border-line/15 bg-elevated/70 shadow-[0_0_60px_var(--pal-shadow)] backdrop-blur-2xl'
    : 'relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line/15 bg-elevated/70 shadow-[0_24px_80px_var(--pal-shadow)] backdrop-blur-2xl';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI assistant"
      className={
        docked
          ? 'fixed inset-0 z-50 flex justify-end'
          : 'fixed inset-0 z-50 flex items-center justify-center p-4'
      }
    >
      <button
        type="button"
        aria-label="Tutup assistant"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />

      <div className={panelClass}>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-line/10 px-4 py-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line/15 bg-neutral/[0.04] px-2.5 py-1 text-[10px] text-slate-300">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                view === 'working' ? 'animate-pulse bg-amber-300' : 'bg-cyan-300'
              }`}
            />
            {view === 'working' ? 'Bekerja' : 'Siap'} · konteks: {context}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDocked((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg border border-line/15 px-2.5 py-1 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
            >
              <PanelRight className="h-3 w-3" />
              {docked ? 'Tampil pusat' : 'Sematkan ke sisi'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 rounded-lg border border-line/15 px-2.5 py-1 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
            >
              Esc
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="scroll-hud flex-1 overflow-y-auto px-4 py-4">
          {view === 'idle' ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="relative mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center">
                  <span className="absolute inset-0 rounded-full border border-dashed border-line/25" />
                  <span className="h-4 w-4 rounded-full border-2 border-cyan-300/80 bg-elevated" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold tracking-tight text-slate-100">
                    {greeting()}. Apa yang bisa saya bantu?
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Saya membaca halaman {context}. Data halaman lain hanya dibaca jika kamu izinkan.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-line/15 bg-well/30 p-3">
                <textarea
                  rows={3}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  placeholder="Ketik atau ucapkan: catat pengeluaran, atur pengingat, ringkas pekan ini..."
                  className="w-full resize-none bg-transparent text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-full border border-line/15 px-2.5 py-1 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
                  >
                    <Plus className="h-3 w-3" />
                    Lampir
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-full border border-line/15 px-2.5 py-1 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
                  >
                    Konteks: halaman ini
                    <ChevronDown className="h-3 w-3 text-slate-500" />
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-full border border-line/15 px-2.5 py-1 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
                  >
                    Mode: otomatis
                    <ChevronDown className="h-3 w-3 text-slate-500" />
                  </button>
                  <button
                    type="button"
                    title="Input suara"
                    className="flex items-center gap-1 rounded-full border border-line/15 px-2.5 py-1 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
                  >
                    <Mic className="h-3 w-3" />
                    Suara
                  </button>
                  <button
                    type="button"
                    onClick={send}
                    className="ml-auto flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-[11px] font-medium text-cyan-100 transition-colors hover:bg-cyan-500/30"
                  >
                    <Send className="h-3 w-3" />
                    Kirim
                    <CornerDownLeft className="h-3 w-3 opacity-60" />
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-medium text-slate-500">Perintah cepat</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {QUICK_COMMANDS.map((command) => (
                    <button
                      key={command}
                      type="button"
                      onClick={() => setDraft((v) => `${v}${command} `)}
                      className="rounded-full border border-line/15 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
                    >
                      {command}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    type="button"
                    onClick={() => {
                      setSent(suggestion.title);
                      setView('working');
                    }}
                    className="rounded-xl border border-line/10 bg-neutral/[0.03] p-3 text-left transition-colors hover:border-cyan-400/40 hover:bg-cyan-500/5"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-md border border-line/15 text-slate-400">
                      <suggestion.icon className="h-3 w-3" />
                    </span>
                    <p className="mt-2 text-xs font-medium text-slate-200">{suggestion.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{suggestion.text}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm border border-cyan-400/30 bg-cyan-500/15 px-3 py-2 text-[11px] text-cyan-100">
                {sent}
              </div>

              <div className="rounded-xl border border-dashed border-line/20 bg-well/25 p-3 font-mono text-[10px] leading-relaxed text-slate-400">
                {LOG_LINES.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>

              {PROPOSALS.filter((p) => !rejected[p.id]).map((proposal) => (
                <div
                  key={proposal.id}
                  className={`rounded-xl border p-3 ${
                    approved[proposal.id]
                      ? 'border-emerald-400/30 bg-emerald-500/5'
                      : 'border-line/15 bg-neutral/[0.03]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[9px] font-medium text-cyan-300">
                        {proposal.action} · {proposal.domain}
                      </span>
                      <span className="truncate text-xs font-medium text-slate-200">{proposal.title}</span>
                    </div>
                    {approved[proposal.id] ? (
                      <span className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-emerald-300">
                        <Check className="h-3 w-3" />
                        Disetujui
                      </span>
                    ) : (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          className="rounded-md border border-line/15 px-2 py-1 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejected((prev) => ({ ...prev, [proposal.id]: true }))}
                          className="rounded-md border border-line/15 px-2 py-1 text-[10px] text-slate-300 transition-colors hover:border-rose-400/50 hover:text-rose-300"
                        >
                          Tolak
                        </button>
                        <button
                          type="button"
                          onClick={() => setApproved((prev) => ({ ...prev, [proposal.id]: true }))}
                          className="rounded-md border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1 text-[10px] font-medium text-cyan-100 transition-colors hover:bg-cyan-500/30"
                        >
                          Setujui
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="mt-1.5 text-[10px] text-slate-400">{proposal.lines[0]}</p>
                  <p className="text-[10px] text-slate-500">{proposal.note}</p>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] text-slate-500">
                  Belum ada yang tersimpan sampai kamu menyetujui.
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={backToIdle}
                    className="rounded-lg border border-line/15 px-3 py-1.5 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
                  >
                    Batal
                  </button>
                  {pending.length > 0 ? (
                    <button
                      type="button"
                      onClick={approveAll}
                      className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-[11px] font-medium text-cyan-100 transition-colors hover:bg-cyan-500/30"
                    >
                      Setujui semua ({pending.length})
                    </button>
                  ) : null}
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-slate-300">{SUMMARY_TEXT}</p>

              <div className="flex flex-wrap gap-1.5">
                {FOLLOW_UPS.map((followUp) => (
                  <button
                    key={followUp}
                    type="button"
                    onClick={() => setDraft(`${followUp} `)}
                    className="rounded-full border border-dashed border-line/20 px-2.5 py-1 text-[10px] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
                  >
                    {followUp}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom input (working view) */}
        {view === 'working' ? (
          <div className="border-t border-line/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Balas atau minta ubah, misalnya: pakai e-wallet saja"
                className="min-w-0 flex-1 rounded-lg border border-line/15 bg-well/35 px-3 py-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
              <button
                type="button"
                title="Input suara"
                className="flex h-8 shrink-0 items-center gap-1 rounded-lg border border-line/15 px-2.5 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
              >
                <Mic className="h-3 w-3" />
                Suara
              </button>
              <button
                type="button"
                onClick={send}
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 text-[11px] font-medium text-cyan-100 transition-colors hover:bg-cyan-500/30"
              >
                <Send className="h-3 w-3" />
                Kirim
              </button>
            </div>
          </div>
        ) : null}

        {/* Footer hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/10 px-4 py-2">
          <p className="text-[9px] text-slate-600">
            ↵ kirim · Shift+↵ baris baru · / perintah · @ data · Esc tutup
          </p>
          <p className="text-[9px] text-slate-500">Perubahan data selalu minta persetujuan dulu</p>
        </div>
      </div>
    </div>
  );
}
