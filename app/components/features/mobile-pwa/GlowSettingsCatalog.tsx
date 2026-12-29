import {
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  Dumbbell,
  Fingerprint,
  Heart,
  QrCode,
  ShoppingCart,
  Sun,
  Users,
  Wallet,
} from 'lucide-react';

export interface GlowModuleItem {
  route: string;
  name: string;
  summary: string;
  status: 'Aktif (Utama)' | 'Tersedia';
  icon: typeof Wallet;
}

export const GLOW_MODULE_CATALOG: GlowModuleItem[] = [
  {
    route: '/glow/money',
    name: 'Keuangan (Catatu)',
    summary: 'Budgeting + Akuntansi keluarga, Payroll Suami, Batch Transfer, & Klaim Lintas Aktor.',
    status: 'Aktif (Utama)',
    icon: Wallet,
  },
  {
    route: '/glow/notebook',
    name: 'Notebook',
    summary: 'Catatan terstruktur & dokumen pribadi harian.',
    status: 'Tersedia',
    icon: BookOpen,
  },
  {
    route: '/glow/tv-pair',
    name: 'Scan QR TV',
    summary: 'Tautkan & kelola perangkat Android TV Dashboard keluarga.',
    status: 'Tersedia',
    icon: QrCode,
  },
  {
    route: '/glow/brain',
    name: 'AI Brain',
    summary: 'Asisten AI umum & manajemen knowledge base.',
    status: 'Tersedia',
    icon: Bot,
  },
  {
    route: '/glow',
    name: 'Hari Ini (Today)',
    summary: 'Ringkasan fokus harian, habit, tracker, & pengingat.',
    status: 'Tersedia',
    icon: Sun,
  },
  {
    route: '/glow/work',
    name: 'Kerja (Work)',
    summary: 'Agenda kerja, carried-over tasks, & target mingguan.',
    status: 'Tersedia',
    icon: Briefcase,
  },
  {
    route: '/glow/calendar',
    name: 'Kalender',
    summary: 'Jadwal acara & kalender ekonomi keluarga.',
    status: 'Tersedia',
    icon: Calendar,
  },
  {
    route: '/glow/groceries',
    name: 'Groceries',
    summary: 'Daftar belanja kebutuhan rumah tangga.',
    status: 'Tersedia',
    icon: ShoppingCart,
  },
  {
    route: '/glow/fitness',
    name: 'Fitness',
    summary: 'Pelacakan olahraga & aktivitas kebugaran.',
    status: 'Tersedia',
    icon: Dumbbell,
  },
  {
    route: '/glow/self-care',
    name: 'Self Care',
    summary: 'Rutinitas perawatan diri & mood log.',
    status: 'Tersedia',
    icon: Heart,
  },
  {
    route: '/glow/user',
    name: 'Pengelola & Anggota',
    summary: 'Kelola akun anggota keluarga & hak akses pos.',
    status: 'Tersedia',
    icon: Users,
  },
];

interface GlowSettingsCatalogProps {
  currentPath: string;
  biometricSupported: boolean;
  biometricEnabled: boolean;
  biometricMessage: string | null;
  onToggleBiometric: () => void;
  onNavigate: (route: string) => void;
}

export function GlowSettingsCatalog({
  currentPath,
  biometricSupported,
  biometricEnabled,
  biometricMessage,
  onToggleBiometric,
  onNavigate,
}: GlowSettingsCatalogProps) {
  return (
    <div className="space-y-3">
      {/* Biometric Lock Control */}
      <div className="rounded-2xl border border-[#e6dfd5] bg-white p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FBEAE3] text-[#A63D17]">
              <Fingerprint className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[12.5px] font-semibold text-[#1c1917]">
                Kunci Biometrik PWA
              </p>
              <p className="text-[10.5px] text-[#78716c]">
                Buka cepat pakai Sidik Jari / Face ID saat buka app
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={!biometricSupported}
            onClick={onToggleBiometric}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              biometricEnabled
                ? 'bg-[#DDF3E4] text-[#1E6B43]'
                : 'bg-[#281c1d] text-white disabled:opacity-40'
            }`}
          >
            {biometricEnabled ? 'Aktif' : 'Aktifkan'}
          </button>
        </div>
        {biometricMessage && (
          <p className="mt-1.5 text-[10.5px] text-[#9a3412]">{biometricMessage}</p>
        )}
      </div>

      {/* Katalog Semua Modul /glow/* */}
      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#78716c]">
          Peta Modul /glow ({GLOW_MODULE_CATALOG.length} Fitur)
        </p>
        <div className="max-h-[42vh] space-y-1.5 overflow-y-auto pr-1">
          {GLOW_MODULE_CATALOG.map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`flex w-full items-start gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-[#9a3412] bg-[#9a3412]/10'
                    : 'border-[#e6dfd5] bg-white hover:bg-[#f7f3ed]'
                }`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#9a3412]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#1c1917]">{item.name}</span>
                    <span className="rounded-full bg-[#f4efe8] px-2 py-0.5 text-[9.5px] font-medium text-[#78716c]">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#78716c]">{item.summary}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
