import { lazy, Suspense, useState } from 'react';
import type { InvitationGalleryItem } from '../types';
import { Reveal } from './reveal';

const GalleryLightbox = lazy(() => import('./gallery-lightbox'));

type GalleryViewProps = {
  items: InvitationGalleryItem[];
};

export function GalleryView({ items }: GalleryViewProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <section id="gallery" className="space-y-5 border-t border-[var(--inv-border)] px-6 py-10">
      <Reveal variant="fade-up" className="space-y-1 text-center">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
          Galeri Momen
        </p>
        <h2 className="font-[var(--inv-font-display)] text-2xl font-semibold text-[var(--inv-ink)]">
          Potret Kebahagiaan
        </h2>
      </Reveal>

      <div className="grid grid-cols-2 gap-3">
        {items.map((item, index) => (
          <Reveal
            key={`${item.url}-${index}`}
            variant="scale"
            delay={index * 0.06}
            className={index === 0 && items.length % 2 === 1 ? 'col-span-2' : ''}
          >
            <figure className="overflow-hidden rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)]">
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`block w-full overflow-hidden text-left ${
                  index === 0 && items.length % 2 === 1 ? 'aspect-[16/10]' : 'aspect-[4/5]'
                }`}
              >
                <img
                  src={item.url}
                  alt={item.caption || `Foto galeri ${index + 1}`}
                  width={600}
                  height={750}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </button>
              {item.caption && (
                <figcaption className="px-3 py-2 text-[11px] text-[var(--inv-muted)]">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          </Reveal>
        ))}
      </div>

      {activeIndex !== null && (
        <Suspense fallback={null}>
          <GalleryLightbox
            items={items}
            index={activeIndex}
            onChangeIndex={setActiveIndex}
            onClose={() => setActiveIndex(null)}
          />
        </Suspense>
      )}
    </section>
  );
}
