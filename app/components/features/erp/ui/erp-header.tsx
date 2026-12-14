import { Award, Plus, Share2, Upload } from 'lucide-react';
import { Button } from '~/components/core';

export function ErpHeaderView({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5 pb-4">
      <h1
        className="text-[28px] font-medium tracking-tight text-[var(--glow-text)]"
        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
      >
        {title}
      </h1>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline">
          <Share2 className="h-3.5 w-3.5 text-[var(--glow-text-muted)]" />
          <span>Referral</span>
        </Button>
        <Button variant="outline">
          <Award className="h-3.5 w-3.5 text-[var(--glow-text-muted)]" />
          <span>Loyalty</span>
        </Button>
        <Button variant="outline">
          <Upload className="h-3.5 w-3.5 text-[var(--glow-text-muted)]" />
          <span>Import dari Excel</span>
        </Button>
        <Button variant="primary" className="px-3">
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Member</span>
        </Button>
      </div>
    </div>
  );
}
