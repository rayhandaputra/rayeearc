import { useEffect, useState } from "react";
import type { SpineCampaign } from "../types";

type HeroShowcaseProps = {
  campaigns: SpineCampaign[];
};

function spineBg(accent: SpineCampaign["accentVar"]) {
  return accent === "brand"
    ? "bg-[var(--pal-brand)] text-white"
    : accent === "accent"
      ? "bg-[var(--pal-accent)] text-[var(--pal-ink)]"
      : "bg-[var(--pal-ink)] text-[var(--pal-on-dark)]";
}

function CampaignCard({ item }: { item: SpineCampaign }) {
  return (
    <>
      <span className="absolute top-5 right-5 text-xs font-bold px-3 py-1.5 rounded-full bg-white text-[var(--pal-ink)]">
        Terkirim ✓
      </span>
      <div className="space-y-2 pr-24">
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20">
          {item.category}
        </span>
        <h3 className="text-lg sm:text-xl font-extrabold leading-snug pt-2 break-words">{item.title}</h3>
        <p className="text-xs sm:text-sm opacity-85">{item.organizer}</p>
      </div>
      <div className="pt-4 border-t border-current/15 flex items-end justify-between gap-3">
        <div>
          <span className="block text-[10px] uppercase opacity-75">Total Produksi</span>
          <span className="text-sm font-extrabold">{item.qtyLabel}</span>
        </div>
        <span className="text-xs font-mono opacity-80 shrink-0">{item.code}</span>
      </div>
    </>
  );
}

export function HeroShowcase({ campaigns }: HeroShowcaseProps) {
  const [activeMode, setActiveMode] = useState<"print" | "digital">("print");
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-advance 10-book vertical spine carousel (terbuka 1 per 1 -> geser kanan -> menutup)
  useEffect(() => {
    if (paused || campaigns.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % campaigns.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [paused, campaigns.length]);

  return (
    <div className="pt-28 pb-16 md:pt-36 md:pb-24 bg-[var(--pal-base)] overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 lg:items-stretch">
          {/* KOLOM 1: Copywriting, Mode Switcher & CTA */}
          <div className="lg:col-span-6 space-y-6 lg:flex lg:flex-col lg:justify-center">
            {/* Pill Mode Toggle (Dribbble-inspired) */}
            <div className="inline-flex self-start w-fit items-center p-1 rounded-full bg-[var(--pal-surface)] border border-[var(--pal-border)]">
              <button
                type="button"
                onClick={() => setActiveMode("print")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all ${
                  activeMode === "print"
                    ? "bg-[var(--pal-ink)] text-[var(--pal-on-dark)] shadow-sm"
                    : "text-[var(--pal-muted)] hover:text-[var(--pal-ink)]"
                }`}
              >
                CETAK EVENT & MERCH
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("digital")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all ${
                  activeMode === "digital"
                    ? "bg-[var(--pal-ink)] text-[var(--pal-on-dark)] shadow-sm"
                    : "text-[var(--pal-muted)] hover:text-[var(--pal-ink)]"
                }`}
              >
                SELF-DESIGN & 1-LINK DRIVE
              </button>
            </div>

            <h1 className="text-[36px] min-[400px]:text-[40px] sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-[var(--pal-ink)] leading-[1.1] sm:leading-[1.12]">
              {activeMode === "print" ? (
                <>
                  Cetak Kebutuhan Event Tanpa Ribet.{" "}
                  <span className="text-[var(--pal-brand)]">Presisi & Anti-Luntur.</span>
                </>
              ) : (
                <>
                  Kelola Desain & Data Peserta{" "}
                  <span className="text-[var(--pal-brand)]">dalam Satu Pintu.</span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-[var(--pal-muted)] leading-relaxed max-w-xl">
              Dari ID Card PVC/RFID, Lanyard Tissue, hingga T-Shirt kepanitiaan—kini terintegrasi
              langsung dengan platform <strong className="text-[var(--pal-ink)]">Self-Design</strong> ala
              Twibbonize dan pengumpulan aset peserta otomatis dalam 1 link Drive.
            </p>

            {/* Value Checklist */}
            <ul className="space-y-2.5 text-sm font-medium text-[var(--pal-ink)]">
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--pal-accent)] text-[var(--pal-ink)] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                Formulasi cetak turun-temurun: warna pekat, tajam, dan tahan gesekan
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--pal-accent)] text-[var(--pal-ink)] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                Bisa desain mandiri di browser atau dibantu penuh oleh tim desainer KINAU
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--pal-accent)] text-[var(--pal-ink)] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                Portal khusus panitia: pantau status produksi & generate link peserta real-time
              </li>
            </ul>

            {/* Dual CTA */}
            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4">
              <a
                href="#cara-pesan"
                className="min-h-12 w-full sm:w-auto text-center inline-flex items-center justify-center px-7 py-4 rounded-full text-sm font-bold bg-[var(--pal-ink)] text-[var(--pal-on-dark)] hover:opacity-90 transition-all shadow-md"
              >
                Mulai Desain & Pesan Sekarang
              </a>
              <a
                href="#portofolio"
                className="min-h-12 w-full sm:w-auto text-center inline-flex items-center justify-center px-6 py-4 rounded-full text-sm font-bold bg-[var(--pal-accent)] text-[var(--pal-ink)] hover:bg-[var(--pal-accent-hover)] transition-colors"
              >
                Lihat Portofolio & Testimoni
              </a>
            </div>
          </div>

          {/* KOLOM 2: Showcase campaign */}
          <div
            className="lg:col-span-6 relative lg:h-full"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setActiveIndex((i) => (i + 1) % campaigns.length);
              if (e.key === "ArrowLeft") setActiveIndex((i) => (i - 1 + campaigns.length) % campaigns.length);
            }}
          >
            <div className="md:rounded-3xl md:bg-[var(--pal-surface)] md:border md:border-[var(--pal-border)] md:p-7 md:shadow-lg">
              {/* Desktop/tablet: punggung buku */}
              <div className="hidden md:flex h-[440px] lg:h-[490px] items-stretch gap-2 overflow-hidden">
                {campaigns.map((item, idx) => {
                  const isOpen = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Buka campaign ${item.title}`}
                      aria-current={isOpen}
                      className={`relative cursor-pointer rounded-2xl transition-all duration-500 ease-out overflow-hidden text-left border border-[var(--pal-border)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pal-brand)] ${
                        isOpen
                          ? "flex-[7] p-5 flex flex-col justify-between"
                          : "flex-[0.65] hover:flex-[0.9] hover:-translate-y-1 flex items-center justify-center"
                      } ${spineBg(item.accentVar)}`}
                    >
                      {isOpen ? (
                        <CampaignCard item={item} />
                      ) : (
                        <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-bold tracking-wider whitespace-nowrap opacity-90">
                          {item.code}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Mobile: kartu aktif + indikator */}
              <div className="md:hidden">
                {campaigns[activeIndex] && (
                  <div
                    className={`relative w-full rounded-2xl border border-[var(--pal-border)] p-5 min-h-[220px] flex flex-col justify-between ${spineBg(
                      campaigns[activeIndex].accentVar,
                    )}`}
                  >
                    <CampaignCard item={campaigns[activeIndex]} />
                  </div>
                )}
                <div className="mt-3 flex items-center overflow-x-auto" role="tablist" aria-label="Pilih campaign">
                  {campaigns.map((item, idx) => {
                    const isOpen = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isOpen}
                        aria-label={`Buka campaign ${item.title}`}
                        onClick={() => setActiveIndex(idx)}
                        className="shrink-0 h-11 min-w-11 px-1 flex items-center justify-center cursor-pointer"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-all duration-300 ${
                            isOpen ? "w-10 bg-[var(--pal-ink)]" : "w-5 bg-[var(--pal-border)]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
