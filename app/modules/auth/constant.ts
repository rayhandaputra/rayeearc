import type { AuthInitialPayload } from '~/components/features/auth/types';

export const INITIAL_AUTH_PAYLOAD: AuthInitialPayload = {
  config: {
    siteName: 'KINAU',
    backLinkText: 'Kembali ke situs',
    backLinkHref: '/landing',
    heading: 'Selamat Datang Kembali!',
    subheading: 'Silakan masukkan detail akun Anda untuk melanjutkan.',
    emailLabel: 'Email',
    emailPlaceholder: 'Alamat email',
    passwordLabel: 'Kata sandi',
    passwordPlaceholder: 'Kata sandi',
    forgotPasswordText: 'Lupa kata sandi?',
    rememberText: 'Ingat saya',
    submitText: 'Masuk',
    magicLinkText: 'Masuk dengan Link Email',
    socialDividerText: 'atau lanjutkan dengan',
    googleText: 'Lanjutkan dengan Google',
    appleText: 'Lanjutkan dengan Apple',
    facebookText: 'Lanjutkan dengan Facebook',
    registerPrompt: 'Belum punya akun?',
    registerLinkText: 'Daftar',
    registerHref: '/landing#kontak',
    redirectAfterLogin: '/glow',
  },
  showcase: {
    brandName: 'KINAU',
    brandLabel: 'Creative Portal',
    headlineLines: ['Karya Terbaik', 'Anda Menanti', 'di Sini.'],
    description:
      'Masuk untuk memantau progres desain, menyetujui revisi langsung di halaman, dan mengakses seluruh file proyek dari brief hingga rilis.',
    closingNote: 'Perjalanan kreatif Anda dimulai di sini.',
    mobileTitle: 'Selamat Datang',
    mobileSubtitle: 'Masuk untuk melanjutkan ke akun Anda.',
    skipText: 'Lewati',
    skipHref: '/templates',
  },
};

export type AuthData = {
  initial: AuthInitialPayload;
  permissions: string[];
};
