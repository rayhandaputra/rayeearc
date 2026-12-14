import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { LandingCategory } from '../types';

interface LandingCategoriesProps {
  title: string;
  subtitle: string;
  categories: LandingCategory[];
}

export function LandingCategories({
  title,
  subtitle,
  categories,
}: LandingCategoriesProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () => setActiveIndex((i) => (i - 1 + categories.length) % categories.length);
  const next = () => setActiveIndex((i) => (i + 1) % categories.length);

  return (
    <section id="produk" className="bg-[var(--landing-bg)] py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-base font-extrabold tracking-tight text-[var(--landing-navy)] sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--landing-text-muted)] sm:text-sm">
            {subtitle}
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={prev}
            aria-label="Produk sebelumnya"
            className="absolute -left-3.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--landing-border)] bg-[var(--landing-card-bg)] text-[var(--landing-text-muted)] shadow-md shadow-[var(--landing-shadow)] hover:text-[var(--landing-navy)] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={next}
            aria-label="Produk berikutnya"
            className="absolute -right-3.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--landing-border)] bg-[var(--landing-card-bg)] text-[var(--landing-text-muted)] shadow-md shadow-[var(--landing-shadow)] hover:text-[var(--landing-navy)] transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <a
                  key={cat.id}
                  href={cat.href}
                  onClick={() => setActiveIndex(idx)}
                  className={`group flex flex-col rounded-2xl border bg-[var(--landing-card-bg)] p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[var(--landing-shadow)] ${
                    isSelected
                      ? 'border-[var(--landing-blue)]/40 ring-2 ring-[var(--landing-blue)]/10'
                      : 'border-[var(--landing-border)]'
                  }`}
                >
                  <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[var(--landing-card-well)] p-2">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <span className="mt-3 mb-1 text-center text-xs font-semibold text-[var(--landing-navy)] group-hover:text-[var(--landing-blue)] transition-colors">
                    {cat.title}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
