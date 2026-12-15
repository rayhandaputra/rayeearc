import type { InvitationLoveStoryItem } from '../types';
import { Reveal } from './reveal';

type LoveStoryViewProps = {
  items: InvitationLoveStoryItem[];
};

export function LoveStoryView({ items }: LoveStoryViewProps) {
  if (items.length === 0) return null;

  return (
    <section className="space-y-5 border-t border-[var(--inv-border)] px-6 py-10">
      <Reveal variant="fade-up" className="space-y-1 text-center">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
          Kisah Kami
        </p>
        <h2 className="font-[var(--inv-font-display)] text-2xl font-semibold text-[var(--inv-ink)]">
          Perjalanan Cinta
        </h2>
      </Reveal>

      <div className="space-y-4 border-l-2 border-[var(--inv-accent)]/30 pl-4">
        {items.map((story, index) => (
          <Reveal key={`${story.title}-${index}`} variant="fade-up" delay={index * 0.06}>
            <div className="relative rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--inv-accent)]">
                {story.date}
              </p>
              <h3 className="mt-1 font-[var(--inv-font-display)] text-base font-semibold text-[var(--inv-ink)]">
                {story.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--inv-muted)]">
                {story.description}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
