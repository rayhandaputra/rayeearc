import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { InvitationGalleryItem } from '../types';

type GalleryLightboxProps = {
  items: InvitationGalleryItem[];
  index: number;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
};

export default function GalleryLightbox({
  items,
  index,
  onChangeIndex,
  onClose,
}: GalleryLightboxProps) {
  const current = items[index];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, items.length, onChangeIndex, onClose]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau foto galeri"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--inv-ink)]/90 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup galeri"
        className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--inv-surface)] text-[var(--inv-ink)] shadow-lg"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="relative flex w-full max-w-md items-center justify-center">
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
            aria-label="Foto sebelumnya"
            className="absolute left-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--inv-surface)]/85 text-[var(--inv-ink)] shadow"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <img
          src={current.url}
          alt={current.caption || `Foto ${index + 1}`}
          className="max-h-[75vh] w-auto rounded-[var(--inv-radius)] object-contain shadow-2xl"
        />

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((index + 1) % items.length)}
            aria-label="Foto berikutnya"
            className="absolute right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--inv-surface)]/85 text-[var(--inv-ink)] shadow"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {current.caption && (
        <p className="mt-4 max-w-md text-center text-xs text-[var(--inv-on-accent)]">
          {current.caption}
        </p>
      )}
    </div>
  );
}
