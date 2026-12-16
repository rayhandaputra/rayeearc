import { useState, type FormEvent } from "react";

export function InquiryForm() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div className="lg:col-span-5 space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
          HUBUNGI TIM KINAU
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)] leading-tight">
          Ada Pertanyaan atau Butuh Penawaran Khusus?
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-muted)] leading-relaxed">
          Tinggalkan detail kebutuhan acara, pengadaan instansi, atau proyek sistem digital Anda. Tim konsultan PT Kinau Digital Kreatif akan merespons cepat di jam kerja.
        </p>
        <div className="p-5 rounded-2xl bg-[var(--pal-surface)] border border-[var(--pal-border)] space-y-2 text-sm">
          <p className="font-bold text-[var(--pal-ink)]">Estimasi Respons Cepat</p>
          <p className="text-[var(--pal-muted)]">
            Rata-rata balasan &lt; 15 menit pada hari kerja (Senin – Sabtu, 08.00 – 17.00 WIB).
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-6 sm:p-8 shadow-sm">
        {submitted ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[var(--pal-accent)] text-[var(--pal-ink)] font-black text-xl flex items-center justify-center mx-auto">
              ✓
            </div>
            <h3 className="text-2xl font-extrabold text-[var(--pal-ink)]">
              Pertanyaan Anda Berhasil Terkirim
            </h3>
            <p className="text-sm text-[var(--pal-muted)] max-w-md mx-auto">
              Terima kasih telah menghubungi PT Kinau Digital Kreatif. Tim kami akan segera menghubungi nomor WhatsApp Anda.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="px-6 py-2.5 rounded-full text-sm font-bold border border-[var(--pal-border)] hover:bg-[var(--pal-surface)]"
            >
              Kirim Pertanyaan Lain
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--pal-ink)]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama Anda"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--pal-base)] border border-[var(--pal-border)] text-sm focus:outline-none focus:border-[var(--pal-brand)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--pal-ink)]">
                  Asal Instansi / Nama Event
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: BEM Kampus / PT Maju"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--pal-base)] border border-[var(--pal-border)] text-sm focus:outline-none focus:border-[var(--pal-brand)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--pal-ink)]">
                  Nomor WhatsApp Aktif
                </label>
                <input
                  type="tel"
                  required
                  placeholder="08xx-xxxx-xxxx"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--pal-base)] border border-[var(--pal-border)] text-sm focus:outline-none focus:border-[var(--pal-brand)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--pal-ink)]">
                  Kategori Kebutuhan
                </label>
                <select className="w-full px-4 py-3 rounded-xl bg-[var(--pal-base)] border border-[var(--pal-border)] text-sm focus:outline-none focus:border-[var(--pal-brand)]">
                  <option>Percetakan ID Card, Lanyard & Merch</option>
                  <option>Platform Self-Design & 1-Link Drive</option>
                  <option>Pembuatan ERP Kampus / Perusahaan</option>
                  <option>Landing Page / Custom Mobile Apps</option>
                  <option>Digital Wedding / Event Invitation</option>
                  <option>Kerjasama Vendor & Pengadaan</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--pal-ink)]">
                Detail Pertanyaan / Kebutuhan
              </label>
              <textarea
                rows={4}
                required
                placeholder="Ceritakan perkiraan jumlah pesanan, deadline acara, atau sistem digital yang ingin dibangun..."
                className="w-full px-4 py-3 rounded-xl bg-[var(--pal-base)] border border-[var(--pal-border)] text-sm focus:outline-none focus:border-[var(--pal-brand)]"
              />
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-4 rounded-full text-sm font-bold bg-[var(--pal-ink)] text-[var(--pal-on-dark)] hover:opacity-90 transition-opacity"
            >
              Kirim Pertanyaan Sekarang
            </button>
          </form>
        )}
      </div>
    </div>
  );
}