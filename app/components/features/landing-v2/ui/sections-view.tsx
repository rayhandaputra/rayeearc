import type {
  ArticleItem,
  DigitalServiceItem,
  MetricItem,
  PortfolioReview,
  ProductCardItem,
  QualityStep,
} from "../types";

export function MetricsStripView({ items }: { items: MetricItem[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
      {items.map((m) => (
        <div key={m.label} className="space-y-1">
          <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--pal-brand)]">
            {m.value}
          </div>
          <div className="text-sm sm:text-base font-bold text-[var(--pal-ink)]">{m.label}</div>
          <div className="text-xs text-[var(--pal-muted)]">{m.sublabel}</div>
        </div>
      ))}
    </div>
  );
}

export function ProductCatalogView({ products }: { products: ProductCardItem[] }) {
  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
            KATALOG PRODUK UTAMA
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)]">
            Perlengkapan Kepanitiaan & Branding Best-Seller
          </h2>
        </div>
        <p className="text-sm text-[var(--pal-muted)] max-w-md">
          Semua produk terhubung dengan sistem manajemen aset peserta 1 pintu agar distribusi data tidak tercecer.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((prod) => (
          <div
            key={prod.id}
            className={`rounded-3xl p-6 flex flex-col justify-between border transition-all ${
              prod.highlight
                ? "bg-[var(--pal-ink)] text-[var(--pal-on-dark)] border-[var(--pal-ink)] shadow-lg"
                : "bg-[var(--pal-surface-elevated)] text-[var(--pal-ink)] border-[var(--pal-border)] hover:border-[var(--pal-brand)]"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                    prod.highlight
                      ? "bg-[var(--pal-accent)] text-[var(--pal-ink)]"
                      : "bg-[var(--pal-brand-soft)] text-[var(--pal-brand)]"
                  }`}
                >
                  {prod.badge}
                </span>
              </div>

              {/* Visual Placeholder Frame */}
              <div
                className={`h-36 rounded-2xl flex items-center justify-center border ${
                  prod.highlight
                    ? "bg-white/10 border-white/15"
                    : "bg-[var(--pal-surface)] border-[var(--pal-border)]"
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-wider opacity-70">
                  {prod.title}
                </span>
              </div>

              <h3 className="text-xl font-extrabold">{prod.title}</h3>
              <p
                className={`text-sm leading-relaxed ${
                  prod.highlight ? "text-[var(--pal-on-dark-muted)]" : "text-[var(--pal-muted)]"
                }`}
              >
                {prod.desc}
              </p>

              <ul className="space-y-1.5 pt-2">
                {prod.specs.map((spec) => (
                  <li key={spec} className="text-xs flex items-center gap-2 opacity-90">
                    <span className="text-[var(--pal-brand)] font-bold">•</span> {spec}
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={prod.href}
              className={`mt-6 w-full py-3 rounded-full text-center text-sm font-bold transition-opacity hover:opacity-90 ${
                prod.highlight
                  ? "bg-[var(--pal-surface-elevated)] text-[var(--pal-ink)]"
                  : "bg-[var(--pal-ink)] text-[var(--pal-on-dark)]"
              }`}
            >
              {prod.ctaLabel}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PortfolioReviewsView({ reviews }: { reviews: PortfolioReview[] }) {
  return (
    <div className="space-y-12">
      <div className="max-w-2xl space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
          PORTOFOLIO & ULASAN NYATA
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)]">
          Dipercaya di Ratusan Panggung Acara Nyata
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-muted)]">
          Dokumentasi penggunaan atribut fisik KINAU sekaligus pengalaman panitia mengelola data peserta dalam satu tautan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-6 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="h-44 rounded-2xl bg-[var(--pal-surface)] border border-[var(--pal-border)] p-4 flex flex-col justify-between">
                <span className="self-start text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--pal-brand-soft)] text-[var(--pal-brand)]">
                  {rev.category}
                </span>
                <div>
                  <p className="text-sm font-extrabold text-[var(--pal-ink)]">{rev.eventTitle}</p>
                  <p className="text-xs text-[var(--pal-muted)]">{rev.itemsDelivered}</p>
                </div>
              </div>

              <blockquote className="text-sm text-[var(--pal-ink)] leading-relaxed italic">
                &ldquo;{rev.quote}&rdquo;
              </blockquote>
            </div>

            <div className="pt-4 border-t border-[var(--pal-border)]">
              <p className="text-sm font-bold text-[var(--pal-ink)]">{rev.author}</p>
              <p className="text-xs text-[var(--pal-muted)]">{rev.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AboutCompanyView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      {/* Foto Riil Logo KINAU di Dinding Kantor */}
      <div className="lg:col-span-6">
        <div className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-4 shadow-sm">
          <img
            src="/kinau-landing-asset/company-kinau-logo.jpeg"
            alt="Logo 3D KINAU pada dinding kantor PT Kinau Digital Kreatif"
            className="aspect-[4/3] w-full rounded-2xl border border-[var(--pal-border)] object-cover"
            loading="lazy"
          />
        </div>
      </div>

      {/* Penjelasan Tentang Kami */}
      <div className="lg:col-span-6 space-y-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
          TENTANG PT KINAU DIGITAL KREATIF
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)] leading-tight">
          Memadukan Presisi Manufaktur Cetak dengan Kemudahan Teknologi Digital
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-muted)] leading-relaxed">
          Berangkat dari pengalaman menangani ribuan kebutuhan atribut acara,{" "}
          <strong className="text-[var(--pal-ink)]">KINAU (PT Kinau Digital Kreatif)</strong> hadir untuk
          menghapus kerumitan klasik dunia percetakan.
        </p>
        <p className="text-sm sm:text-base text-[var(--pal-muted)] leading-relaxed">
          Panitia dan instansi tidak seharusnya menghabiskan waktu berhari-hari hanya untuk merapikan file desain
          dan foto peserta secara manual. Dengan workshop produksi mandiri dan sistem manajemen berbasis cloud,
          setiap cetakan hadir presisi dalam alur kerja satu pintu.
        </p>
      </div>
    </div>
  );
}

export function ProductionMachineView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-6 space-y-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
          PRODUSEN TANGAN PERTAMA
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)] leading-tight">
          Diproduksi Langsung dengan Mesin Printer Industri Skala Besar
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-muted)] leading-relaxed">
          Seluruh proses cetak ID Card dan atribut kepanitiaan dikerjakan langsung di fasilitas produksi KINAU
          menggunakan mesin cetak beresolusi tinggi—bukan dilempar ke pihak ketiga.
        </p>
        <ul className="space-y-3 pt-2">
          {[
            {
              title: "High-Definition Color Calibration",
              desc: "Akurasi warna desain di layar terjaga konsisten hingga ke hasil cetak fisik.",
            },
            {
              title: "Kapasitas Produksi Massal",
              desc: "Siap menangani puluhan hingga ribuan pcs dalam satu siklus jadwal acara.",
            },
            {
              title: "Quality Control Berlapis",
              desc: "Pengecekan fisik ketajaman warna dan presisi potongan sebelum dikemas.",
            },
          ].map((item) => (
            <li
              key={item.title}
              className="p-4 rounded-2xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)]"
            >
              <p className="text-sm font-bold text-[var(--pal-ink)]">{item.title}</p>
              <p className="text-xs text-[var(--pal-muted)] mt-0.5">{item.desc}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Gambar Mesin Printer Besar */}
      <div className="lg:col-span-6">
        <div className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-6 shadow-sm">
          <img
            src="/kinau-landing-asset/printer-card.png"
            alt="Mesin printer kartu ID Card di workshop KINAU"
            className="aspect-[4/3] w-full rounded-2xl border border-[var(--pal-border)] object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}

export function QualityStepsView({ steps }: { steps: QualityStep[] }) {
  return (
    <div className="space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
          STANDAR KUALITAS PRODUKSI
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)]">
          Rahasia Hasil Cetak Anti-Luntur & Tahan Lama
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-muted)]">
          Formulasi teknologi cetak turun-temurun yang menjaga ketajaman warna dan ketahanan fisik kartu.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((s) => (
          <div
            key={s.step}
            className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-6 space-y-4"
          >
            <span className="inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-[var(--pal-accent)] text-[var(--pal-ink)]">
              STEP {s.step}
            </span>
            <h3 className="text-lg font-extrabold text-[var(--pal-ink)]">{s.title}</h3>
            <p className="text-sm text-[var(--pal-muted)] leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CtaBannerPrimaryView() {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className="space-y-3 max-w-2xl">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-accent)] leading-tight">
          Dapatkan sekarang juga, wujudkan ide kreatif Anda bersama kami.
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-on-dark-muted)]">
          Mulai dari satu kartu hingga ribuan paket perlengkapan kepanitiaan, semua diproses dengan standar kualitas terbaik.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 shrink-0">
        <a
          href="#cara-pesan"
          className="px-7 py-4 rounded-full text-sm font-bold bg-[var(--pal-surface-elevated)] text-[var(--pal-ink)] hover:opacity-90 transition-opacity"
        >
          Buat Campaign & Pesan Sekarang
        </a>
      </div>
    </div>
  );
}

export function TrustStatementBannerView() {
  return (
    <div className="rounded-3xl bg-[var(--pal-surface)] border border-[var(--pal-border)] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className="flex items-start gap-5 max-w-2xl">
        <div className="w-14 h-14 rounded-2xl bg-[var(--pal-brand)] text-white flex items-center justify-center font-black text-xl shrink-0">
          ✓
        </div>
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--pal-brand)]">
            PT KINAU DIGITAL KREATIF
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--pal-ink)]">
            Kepercayaan dibangun lewat kualitas nyata.
          </h2>
          <p className="text-sm text-[var(--pal-muted)] leading-relaxed">
            Komitmen menghadirkan produk fisik yang tangguh dan sistem manajemen acara yang transparan di setiap pesanan.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <a
          href="#portofolio"
          className="px-6 py-3.5 rounded-full text-sm font-bold bg-[var(--pal-ink)] text-[var(--pal-on-dark)] hover:opacity-90"
        >
          Lihat Portofolio →
        </a>
        <a
          href="#kontak"
          className="px-6 py-3.5 rounded-full text-sm font-bold bg-[var(--pal-surface-elevated)] text-[var(--pal-ink)] border border-[var(--pal-border)] hover:bg-[var(--pal-base)]"
        >
          Hubungi Kami →
        </a>
      </div>
    </div>
  );
}

export function ArticlesGridView({ articles }: { articles: ArticleItem[] }) {
  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
            ARTIKEL & PANDUAN EVENT
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)]">
            Wawasan & Tips Manajemen Kepanitiaan
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {articles.map((art) => (
          <article
            key={art.slug}
            className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-6 flex flex-col justify-between space-y-5 hover:border-[var(--pal-brand)] transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--pal-brand)]">{art.category}</span>
                <span className="text-[var(--pal-muted)]">{art.readTime}</span>
              </div>
              <h3 className="text-lg font-extrabold text-[var(--pal-ink)] leading-snug">
                {art.title}
              </h3>
              <p className="text-sm text-[var(--pal-muted)] leading-relaxed">{art.excerpt}</p>
            </div>
            <a
              href={`#artikel-${art.slug}`}
              className="text-sm font-bold text-[var(--pal-brand)] hover:underline inline-flex items-center gap-1"
            >
              Baca Selengkapnya →
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}

export function CtaBannerCorporateView() {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className="space-y-3 max-w-2xl">
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-[var(--pal-accent)]">
          SOLUSI PERSONAL & INSTANSI
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-on-dark)] leading-tight">
          Solusi advertising dan kebutuhan event terbaik all-in-one. Konsultasikan kebutuhan Anda sekarang juga.
        </h2>
      </div>
      <a
        href="#kontak"
        className="px-7 py-4 rounded-full text-sm font-bold bg-[var(--pal-accent)] text-[var(--pal-ink)] hover:bg-[var(--pal-accent-hover)] transition-colors shrink-0 text-center"
      >
        Konsultasi Kebutuhan Sekarang
      </a>
    </div>
  );
}

export function DigitalExpansionView({ services }: { services: DigitalServiceItem[] }) {
  return (
    <div className="space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
          KINAU DIGITAL ECOSYSTEM
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)]">
          Lebih dari Sekadar Percetakan: Solusi Produk Digital Terintegrasi
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-muted)] leading-relaxed">
          Selain kebutuhan cetak fisik, <strong className="text-[var(--pal-ink)]">PT Kinau Digital Kreatif</strong>{" "}
          mengembangkan berbagai produk perangkat lunak kustom untuk menunjang operasional kampus, perusahaan, maupun acara personal.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((srv) => (
          <div
            key={srv.title}
            className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-7 space-y-4 hover:border-[var(--pal-brand)] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[var(--pal-brand-soft)] text-[var(--pal-brand)]">
                {srv.tag}
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-[var(--pal-ink)]">{srv.title}</h3>
            <p className="text-sm text-[var(--pal-muted)] leading-relaxed">{srv.desc}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {srv.highlights.map((h) => (
                <span
                  key={h}
                  className="text-xs font-medium px-3 py-1 rounded-full bg-[var(--pal-surface)] text-[var(--pal-ink)]"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CorporateFooterView() {
  return (
    <footer className="bg-[var(--pal-ink)] text-[var(--pal-on-dark)] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Kolom 1: Identitas PT & Alamat */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--pal-brand)] flex items-center justify-center text-white font-black text-lg relative overflow-hidden">
                K
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[var(--pal-accent)] rounded-tl-md" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">KINAU</span>
            </div>
            <p className="text-sm font-bold text-[var(--pal-accent)]">
              PT Kinau Digital Kreatif
            </p>
            <p className="text-xs text-[var(--pal-on-dark-muted)] leading-relaxed">
              Jl. Raya Digital Kreatif No. 88, Kawasan Industri & Bisnis, Indonesia.
            </p>
          </div>

          {/* Kolom 2: Shortcut Produk & Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--pal-accent)]">
              Produk & Platform
            </h4>
            <ul className="space-y-2 text-sm text-[var(--pal-on-dark-muted)]">
              <li><a href="#produk" className="hover:text-white">ID Card PVC & RFID</a></li>
              <li><a href="#produk" className="hover:text-white">Lanyard & T-Shirt Panitia</a></li>
              <li><a href="#cara-pesan" className="hover:text-white">Self-Design Studio</a></li>
              <li><a href="#solusi-digital" className="hover:text-white">ERP Kampus & Perusahaan</a></li>
              <li><a href="/login" className="hover:text-white">Portal Login Pelanggan & Admin</a></li>
            </ul>
          </div>

          {/* Kolom 3: Potensi Kerjasama */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--pal-accent)]">
              Potensi Kerjasama
            </h4>
            <ul className="space-y-2 text-sm text-[var(--pal-on-dark-muted)]">
              <li><a href="#kontak" className="hover:text-white">Vendor Resmi Kampus & BEM</a></li>
              <li><a href="#kontak" className="hover:text-white">Mitra Event Organizer (EO)</a></li>
              <li><a href="#kontak" className="hover:text-white">Pengadaan Korporat & Instansi</a></li>
              <li><a href="#portofolio" className="hover:text-white">Portofolio & Studi Kasus</a></li>
            </ul>
          </div>

          {/* Kolom 4: Kontak & Sosial Media */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--pal-accent)]">
              Kontak Kami
            </h4>
            <ul className="space-y-2 text-sm text-[var(--pal-on-dark-muted)]">
              <li>WhatsApp: +62 812-0000-0000</li>
              <li>Email: halo@kinau.id</li>
              <li>Senin – Sabtu, 08.00 – 17.00 WIB</li>
            </ul>
            <div className="flex items-center gap-2 pt-2">
              {["Instagram", "TikTok", "LinkedIn"].map((soc) => (
                <a
                  key={soc}
                  href={`#${soc.toLowerCase()}`}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-[var(--pal-accent)] hover:text-[var(--pal-ink)] transition-colors"
                >
                  {soc}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--pal-on-dark-muted)]">
          <p>© 2026 PT Kinau Digital Kreatif. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex gap-5">
            <a href="#syarat" className="hover:text-white">Syarat & Ketentuan</a>
            <a href="#privasi" className="hover:text-white">Kebijakan Privasi</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
