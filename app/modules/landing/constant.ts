import type { LandingConfig, LandingInitialPayload } from '~/components/features/landing/types';

export const LANDING_CONFIG: LandingConfig = {
  siteName: 'KINAU',
  loginText: 'Portal Klien',
  loginHref: '/login',
  copyright: '© 2026 PT Kinau Digital Kreatif. Seluruh hak cipta dilindungi.',
};

export const INITIAL_LANDING_PAYLOAD: LandingInitialPayload = {
  config: LANDING_CONFIG,
  navItems: [
    { label: 'Home', href: '#beranda', active: true },
    { label: 'Tentang Kami', href: '#tentang-kami' },
    { label: 'Produk', href: '#produk' },
    { label: 'Layanan', href: '#cara-pesan' },
    { label: 'Portofolio', href: '#produk' },
    { label: 'Kontak', href: '#kontak' },
  ],
  heroSlides: [
    {
      id: 'slide-1',
      eyebrow: 'SELAMAT DATANG DI',
      title: 'KINAU ID Card',
      highlightSubtitle: 'Cetak Kartu & Kredensial',
      description: 'Solusi Cetak ID Card & Kartu Akses Profesional',
      primaryCtaText: 'Hubungi Kami',
      primaryCtaHref: '#kontak',
      secondaryCtaText: 'Lihat Katalog',
      secondaryCtaHref: '#produk',
      microCaption: 'LAYANAN CETAK PRESISI & TAHAN LAMA UNTUK PERUSAHAAN',
      stickerTop: 'Penawaran',
      stickerBottom: 'Spesial',
      lanyardImage: '/kinau-landing-asset/id-card-with-lanyard.png',
      cardImage: '/kinau-landing-asset/card-rfid.png',
    },
  ],
  categoriesTitle: 'PRODUK UNGGULAN — KINAU ID Card',
  categoriesSubtitle: 'Beragam jenis kartu identitas berkualitas tinggi & presisi',
  categories: [
    {
      id: 'cat-1',
      title: 'ID Card PVC',
      image: '/kinau-landing-asset/id-card.png',
      href: '#produk',
    },
    {
      id: 'cat-2',
      title: 'Kartu RFID / NFC',
      image: '/kinau-landing-asset/card-rfid.png',
      href: '#produk',
    },
    {
      id: 'cat-3',
      title: 'Lanyard Custom',
      image: '/kinau-landing-asset/lanyard.png',
      href: '#produk',
    },
    {
      id: 'cat-4',
      title: 'Card Holder',
      image: '/kinau-landing-asset/tag-cover.png',
      href: '#produk',
    },
    {
      id: 'cat-5',
      title: 'Member Card',
      image: '/kinau-landing-asset/card-vip.png',
      href: '#produk',
    },
  ],
  about: {
    eyebrow: 'Tentang Kami — KINAU ID Card',
    title: 'Solusi Kredensial Terpercaya untuk Korporat & Institusi',
    description:
      'Kami menghadirkan layanan cetak ID card, kartu akses RFID/NFC, dan lanyard kustom dengan teknologi printer termal modern serta bahan PVC berkualitas tinggi standar industri. Setiap produk dikerjakan dengan presisi tinggi, tahan lama, dan waktu produksi yang cepat untuk memenuhi kebutuhan branding perusahaan Anda.',
    ctaText: 'Selengkapnya',
    ctaHref: '#cara-pesan',
    image: '/kinau-landing-asset/printer-card.png',
  },
  stepsEyebrow: 'Cara Pesan',
  stepsTitle: 'Tiga langkah, semua dari rumah',
  steps: [
    {
      number: '01',
      title: 'Unggah desain & data',
      description:
        'Rancang ID Card Anda sendiri atau unggah file desain, lalu isi data nama dan jabatan.',
      tone: 'blue',
      icon: 'upload',
    },
    {
      number: '02',
      title: 'Kami periksa & konfirmasi',
      description:
        'Tim Kinau mengecek ukuran, resolusi, dan kelengkapan file sebelum masuk proses cetak.',
      tone: 'purple',
      icon: 'check',
    },
    {
      number: '03',
      title: 'Cetak & kirim',
      description:
        'ID Card dicetak presisi, dikemas rapi, lalu dikirim langsung ke alamat Anda.',
      tone: 'gold',
      icon: 'box',
    },
  ],
  footerLinks: [
    { label: 'Produk', href: '#produk' },
    { label: 'Layanan', href: '#cara-pesan' },
    { label: 'Kontak', href: '#kontak' },
  ],
};

export type LandingData = {
  initial: LandingInitialPayload;
  permissions: string[];
};
