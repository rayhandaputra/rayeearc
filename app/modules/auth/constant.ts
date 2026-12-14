import type { AuthInitialPayload } from '~/components/features/auth/types';

export const INITIAL_AUTH_PAYLOAD: AuthInitialPayload = {
  config: {
    siteName: 'KINAU',
    backLinkText: 'Kembali ke situs',
    backLinkHref: '/landing',
    heading: 'Selamat datang kembali',
    subheading: 'Masuk untuk melihat proyek dan file kamu bersama tim Kinau.',
    emailLabel: 'Email',
    emailPlaceholder: 'nama@perusahaan.com',
    passwordLabel: 'Kata sandi',
    passwordPlaceholder: 'Masukkan kata sandi',
    forgotPasswordText: 'Lupa kata sandi?',
    forgotPasswordHref: '#lupa-sandi',
    rememberText: 'Ingat saya di perangkat ini',
    submitText: 'Masuk',
    dividerText: 'atau',
    magicLinkText: 'Kirim link masuk ke email',
    registerPrompt: 'Belum punya akun?',
    registerLinkText: 'Hubungi tim kami',
    registerHref: '/landing#kontak',
    redirectAfterLogin: '/glow',
  },
  showcase: {
    badge: 'Portal klien Kinau',
    headlinePrefix: 'Pantau',
    headlineHighlight: 'proyek kreatifmu',
    headlineSuffix: ', dari brief sampai rilis',
    description:
      'Lihat progres desain dan website, beri revisi langsung di halaman, dan unduh semua file hasil kerja tanpa bolak-balik chat.',
    cardEyebrow: 'Proyek aktif',
    cardTitle: 'Redesain Website Brand Lokal',
    cardStage: 'Tahap desain',
    progressLabel: 'Progres',
    progressPercent: 60,
    milestones: [
      { label: 'Brief & riset kebutuhan', status: 'done' },
      { label: 'Moodboard & arah visual disetujui', status: 'done' },
      { label: 'Desain UI halaman utama', status: 'current' },
      { label: 'Development & rilis produksi', status: 'pending' },
    ],
    toastInitials: 'TK',
    toastTitle: 'File baru siap ditinjau',
    toastMeta: 'Mockup_v2.fig · dari Tim Kinau',
    copyright: '© Kinau Creative Studio',
    securityNote: 'Workspace terenkripsi',
  },
};

export type AuthData = {
  initial: AuthInitialPayload;
  permissions: string[];
};
