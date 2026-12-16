import type {
  ArticleItem,
  DigitalServiceItem,
  MegaMenuCategory,
  MetricItem,
  OrderTrack,
  PortfolioReview,
  ProductCardItem,
  QualityStep,
  SpineCampaign,
} from "~/components/features/landing-v2/types";

export const NAV_LINKS = [
  { label: "Portofolio", href: "#portofolio" },
  { label: "Tentang Kami", href: "#tentang-kami" },
  { label: "Cara Pesan", href: "#cara-pesan" },
  { label: "Artikel", href: "#artikel" },
];

export const MEGA_MENU_CATEGORIES: MegaMenuCategory[] = [
  {
    title: "Percetakan & Atribut Event",
    badge: "Best Seller",
    items: [
      {
        name: "ID Card PVC & RFID",
        desc: "Cetak tajam presisi standar ATM, anti-luntur, tersedia opsi chip RFID.",
        href: "#produk",
        tag: "Terlaris",
      },
      {
        name: "Lanyard Custom Printing",
        desc: "Bahan tissue lembut full-color 2 sisi dengan pengait logam kokoh.",
        href: "#produk",
      },
      {
        name: "T-Shirt & Paket Bundling",
        desc: "Seragam panitia nyaman seharian + paket hemat kebutuhan acara.",
        href: "#produk",
      },
    ],
  },
  {
    title: "Ekosistem Digital Event",
    badge: "1-Pintu",
    items: [
      {
        name: "KINAU Self-Design Studio",
        desc: "Platform desain mandiri ala Twibbonize langsung dari browser Anda.",
        href: "#cara-pesan",
        tag: "Baru",
      },
      {
        name: "1-Link Drive Kepanitiaan",
        desc: "Satu tautan terpusat untuk kumpul foto & data seluruh peserta tanpa tercecer.",
        href: "#cara-pesan",
      },
    ],
  },
  {
    title: "Solusi Digital & Software",
    items: [
      {
        name: "Custom ERP Perusahaan & Kampus",
        desc: "Sistem manajemen akademik, keuangan, dan inventaris terintegrasi.",
        href: "#solusi-digital",
      },
      {
        name: "Landing Page & Custom Mobile Apps",
        desc: "Aplikasi web & mobile berkecepatan tinggi sesuai kebutuhan bisnis.",
        href: "#solusi-digital",
      },
      {
        name: "Digital Wedding & Event Invitation",
        desc: "Undangan digital interaktif lengkap dengan manajemen RSVP tamu.",
        href: "#solusi-digital",
      },
    ],
  },
];

export const HERO_SPINE_CAMPAIGNS: SpineCampaign[] = [
  { id: "c1", code: "CMP-01", title: "Festival Inovasi Kampus Nasional", organizer: "BEM Universitas Indonesia", qtyLabel: "1.450 ID Card & Lanyard", category: "Event Kampus", accentVar: "brand" },
  { id: "c2", code: "CMP-02", title: "Annual Tech Summit 2026", organizer: "PT Nusantara Digital", qtyLabel: "850 RFID Pass + T-Shirt", category: "Korporat", accentVar: "ink" },
  { id: "c3", code: "CMP-03", title: "Olimpiade Sains Pelajar", organizer: "Dinas Pendidikan Provinsi", qtyLabel: "2.100 ID Card Peserta", category: "Instansi", accentVar: "accent" },
  { id: "c4", code: "CMP-04", title: "Konferensi Nasional Ekonomi Kreatif", organizer: "Kementerian & Mitra EO", qtyLabel: "600 Paket Bundling VIP", category: "Konferensi", accentVar: "brand" },
  { id: "c5", code: "CMP-05", title: "Pekan Olahraga Mahasiswa Daerah", organizer: "BAPOMI Regional", qtyLabel: "1.800 Lanyard & ID Card", category: "Olahraga", accentVar: "ink" },
  { id: "c6", code: "CMP-06", title: "Music & Art Creative Expo", organizer: "Ruang Kreasi EO", qtyLabel: "950 Wristband & Panitia Kit", category: "Festival", accentVar: "accent" },
  { id: "c7", code: "CMP-07", title: "Rapat Kerja Nasional Perbankan", organizer: "Bank Syariah Mitra", qtyLabel: "420 Smart ID Card", category: "Perbankan", accentVar: "brand" },
  { id: "c8", code: "CMP-08", title: "Seminar Nasional Kesehatan", organizer: "Ikatan Dokter Muda", qtyLabel: "780 ID Card & Lanyard", category: "Seminar", accentVar: "ink" },
  { id: "c9", code: "CMP-09", title: "Wisuda & Pengukuhan Sarjana", organizer: "Universitas Islam Malang", qtyLabel: "1.600 Panitia & Tamu VIP", category: "Akademik", accentVar: "accent" },
  { id: "c10", code: "CMP-10", title: "Startup Founders Gathering", organizer: "Bandung Tech Hub", qtyLabel: "350 Custom Pass", category: "Komunitas", accentVar: "brand" },
];

export const METRICS_DATA: MetricItem[] = [
  { value: "150.000+", label: "ID Card & Lanyard Tercetak", sublabel: "Presisi tinggi & anti-luntur" },
  { value: "1.200+", label: "Event & Instansi Terbantu", sublabel: "Dari panitia kampus hingga korporat" },
  { value: "24 Jam", label: "Opsi Produksi Kilat", sublabel: "Solusi aman saat mepet deadline" },
  { value: "99,4%", label: "Tingkat Kepuasan Klien", sublabel: "Akurasi warna & ketepatan kirim" },
];

export const MAIN_PRODUCTS: ProductCardItem[] = [
  {
    id: "id-card",
    badge: "Paling Laris",
    title: "ID Card PVC & RFID",
    desc: "Kartu identitas berbahan PVC standar ATM dengan hasil cetak tajam, tidak mudah patah, dan warna tahan lama.",
    specs: ["Ketebalan 0.76mm Standar ATM", "Opsi Chip RFID 125kHz / Mifare", "Terhubung Self-Design Peserta"],
    ctaLabel: "Desain & Pesan",
    href: "#cara-pesan",
  },
  {
    id: "lanyard",
    badge: "Favorit Panitia",
    title: "Lanyard Custom Printing",
    desc: "Tali gantungan berbahan tissue halus yang nyaman dipakai seharian dengan cetakan full-color dua sisi.",
    specs: ["Bahan Tissue Grade-A Lembut", "Stopper & Pengait Logam Kokoh", "Warna Pekat Anti-Pudar"],
    ctaLabel: "Pilih Ukuran & Pesan",
    href: "#cara-pesan",
  },
  {
    id: "tshirt",
    badge: "Custom Bebas",
    title: "T-Shirt & Seragam Panitia",
    desc: "Kaos kepanitiaan berbahan katun sejuk dengan teknik sablon modern yang menyatu dengan serat kain.",
    specs: ["Cotton Combed 24s / 30s", "Sablon DTF / Plastisol Presisi", "Ukuran Lengkap S hingga 4XL"],
    ctaLabel: "Konsultasi Desain",
    href: "#kontak",
  },
  {
    id: "bundling",
    badge: "Hemat 20%",
    title: "Paket Bundling Kepanitiaan",
    desc: "Solusi praktis ID Card + Lanyard + Kaos Panitia dalam satu pesanan terpadu dan 1 link Drive aset.",
    specs: ["Prioritas Jalur Produksi", "Gratis Setup Template Campaign", "Satu Pintu Data Panitia & Peserta"],
    ctaLabel: "Ambil Paket Hemat",
    href: "#cara-pesan",
    highlight: true,
  },
];

export const PORTFOLIO_REVIEWS: PortfolioReview[] = [
  {
    id: "r1",
    eventTitle: "Seminar Nasional & Expo Mahasiswa",
    category: "Event Kampus",
    itemsDelivered: "850 ID Card PVC + Lanyard Tissue",
    quote: "Biasanya paling pusing ngumpulin foto ratusan peserta buat ID card karena file nyebar di WhatsApp. Pakai link satu pintu dari KINAU, semua beres otomatis dan hasil cetaknya tajam banget.",
    author: "Rizky Pratama",
    role: "Ketua Pelaksana Seminar Nasional",
  },
  {
    id: "r2",
    eventTitle: "Corporate Annual Gathering",
    category: "Perusahaan",
    itemsDelivered: "450 RFID Access Card + T-Shirt Panitia",
    quote: "Deadline mepet H-2 acara, tim KINAU responsif banget bantu beresin layout. Lanyard dan ID Card sampai tepat waktu tanpa ada satu pun yang cacat.",
    author: "Nadia Kusuma",
    role: "HR & Event Coordinator",
  },
  {
    id: "r3",
    eventTitle: "Konferensi Akademik Regional",
    category: "Instansi & Universitas",
    itemsDelivered: "1.200 Paket Bundling Panitia & Peserta",
    quote: "Kualitas cetaknya beda dari vendor biasa, warnanya solid dan nggak luntur kena keringat seharian di lapangan. Portal tracking pesanannya juga memudahkan laporan keuangan kami.",
    author: "Dr. Hendra Wijaya",
    role: "Koordinator Sarana Acara",
  },
];

export const QUALITY_STEPS: QualityStep[] = [
  {
    step: "01",
    title: "Seleksi Material Grade-A",
    desc: "Hanya menggunakan bahan dasar PVC murni, kain tissue lembut, dan tinta pilihan yang telah teruji ketahanannya.",
  },
  {
    step: "02",
    title: "Formulasi Cetak Turun-Temurun",
    desc: "Racikan suhu press dan komposisi tinta khusus yang membuat pigmen warna meresap sempurna dan anti-luntur.",
  },
  {
    step: "03",
    title: "Lapisan Proteksi Ekstra",
    desc: "Finishing pelindung permukaan agar kartu tidak mudah tergores atau pudar meski digunakan di luar ruangan.",
  },
  {
    step: "04",
    title: "Presisi Potong & QC Akhir",
    desc: "Pemotongan sudut yang halus, pemasangan kait presisi, serta pengemasan rapi urut sesuai daftar peserta.",
  },
];

export const ORDER_TRACKS: OrderTrack[] = [
  {
    key: "self",
    tabLabel: "Santai & Mandiri (Self-Design Mode)",
    badge: "Kontrol Penuh Desain",
    headline: "Desain Sendiri Ala Twibbonize & Kumpulkan Data Peserta dalam 1 Link",
    steps: [
      {
        num: "1",
        title: "Buat Campaign di Platform",
        detail: "Pilih produk & unggah bingkai desain acara Anda ke studio self-design KINAU.",
      },
      {
        num: "2",
        title: "Sebar 1 Link Drive Peserta",
        detail: "Panitia dan peserta mengisi nama serta mengunggah foto langsung dari HP masing-masing.",
      },
      {
        num: "3",
        title: "Preview Otomatis & Checkout",
        detail: "Sistem menyusun seluruh layout ID card siap cetak secara otomatis tanpa edit manual.",
      },
    ],
    ctaLabel: "Mulai Buat Campaign Mandiri",
    href: "/login",
  },
  {
    key: "express",
    tabLabel: "Kejar Deadline / Butuh Cepat (Dibantu Admin)",
    badge: "Jalur Prioritas Kilat",
    headline: "Mepet Deadline Acara? Serahkan Aset Mentah, Tim KINAU yang Bereskan",
    steps: [
      {
        num: "1",
        title: "Kirim Logo & Data Mentah",
        detail: "Kirimkan konsep kasar, logo acara, dan daftar nama peserta melalui WhatsApp atau form.",
      },
      {
        num: "2",
        title: "Layouting oleh Tim Desainer",
        detail: "Tim desainer internal kami merapikan seluruh desain hingga siap naik mesin cetak.",
      },
      {
        num: "3",
        title: "Produksi Ekspres & Pengiriman",
        detail: "Pesanan masuk jalur produksi prioritas dengan pemantauan status real-time.",
      },
    ],
    ctaLabel: "Hubungi Admin Jalur Kilat",
    href: "#kontak",
  },
];

export const ARTICLES_DATA: ArticleItem[] = [
  {
    slug: "kumpul-foto-peserta-1-link",
    category: "Manajemen Event",
    readTime: "4 Menit Baca",
    title: "Cara Mengumpulkan Foto & Data 500 Peserta Event dalam 1 Link Tanpa Berantakan",
    excerpt: "Hindari file foto pecah di grup WhatsApp dengan alur pengumpulan aset terpusat otomatis.",
  },
  {
    slug: "perbedaan-lanyard-tissue-polyester",
    category: "Panduan Material",
    readTime: "3 Menit Baca",
    title: "Jangan Salah Pilih: Perbedaan Bahan Lanyard Tissue vs Polyester untuk Acara Seharian",
    excerpt: "Kenali karakter tekstur kain, ketajaman hasil cetak, dan kenyamanan di leher panitia.",
  },
  {
    slug: "checklist-atribut-panitia",
    category: "Tips Kepanitiaan",
    readTime: "5 Menit Baca",
    title: "Checklist Atribut Wajib Panitia Agar Acara Terlihat Profesional di Mata Sponsor",
    excerpt: "Detail visual mulai dari ID Card, lanyard, hingga seragam yang meningkatkan kredibilitas acara.",
  },
];

export const DIGITAL_SERVICES: DigitalServiceItem[] = [
  {
    title: "Custom ERP Perusahaan & ERP Kampus",
    tag: "Enterprise System",
    desc: "Sistem informasi terintegrasi untuk manajemen akademik, keuangan, inventaris aset, SDM, dan pelaporan eksekutif.",
    highlights: ["Modul Keuangan & Akuntansi", "Sistem Akademik & Kampus", "Manajemen Stok & Aset"],
  },
  {
    title: "Landing Page & Web Platform",
    tag: "Web Engineering",
    desc: "Website profil perusahaan hingga platform transaksi interaktif berkecepatan tinggi dengan arsitektur modern.",
    highlights: ["High-Conversion UI/UX", "Integrasi Payment & API", "SEO & Performa Optimal"],
  },
  {
    title: "Custom Mobile Apps (Android & iOS)",
    tag: "Mobile Development",
    desc: "Aplikasi mobile khusus untuk operasional lapangan, absensi, maupun layanan pelanggan bisnis Anda.",
    highlights: ["Android & iOS Native/Hybrid", "Notifikasi Real-Time", "Dashboard Admin Terpadu"],
  },
  {
    title: "Digital Wedding & Event Invitation",
    tag: "Digital Creative",
    desc: "Undangan digital interaktif berbasis web dengan desain eksklusif, galeri, peta lokasi, dan manajemen RSVP tamu.",
    highlights: ["Custom Tema & Domain", "Buku Tamu & RSVP Otomatis", "QR Check-in Lokasi"],
  },
];