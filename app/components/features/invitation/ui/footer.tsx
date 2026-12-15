import { Heart } from 'lucide-react';
import type { InvitationCopyData, InvitationCoupleData } from '../types';
import { Reveal } from './reveal';

type FooterViewProps = {
  copy?: InvitationCopyData;
  couple?: InvitationCoupleData;
};

export function FooterView({ copy, couple }: FooterViewProps) {
  return (
    <footer className="border-t border-[var(--inv-border)] bg-[var(--inv-surface-muted)] px-6 py-12 text-center">
      <Reveal variant="fade-up" className="space-y-4">
        {copy?.closing && (
          <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--inv-muted)]">
            {copy.closing}
          </p>
        )}

        {couple && (
          <div className="space-y-1 pt-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--inv-muted)]">
              Kami yang berbahagia
            </p>
            <p className="font-[var(--inv-font-display)] text-2xl font-semibold text-[var(--inv-ink)]">
              {couple.bride.nickname} &amp; {couple.groom.nickname}
            </p>
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 pt-4 text-[11px] text-[var(--inv-muted)]">
          <Heart className="h-3 w-3 text-[var(--inv-accent)]" />
          <span>RayeeArc Digital Invitation</span>
        </div>
      </Reveal>
    </footer>
  );
}
