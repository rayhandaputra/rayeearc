import { useState, type FormEvent } from 'react';
import { Loader2, Plus } from 'lucide-react';

interface QuickCaptureBarProps {
  isDark: boolean;
  onCapture: (title: string) => Promise<void>;
}

export function QuickCaptureBar({ isDark, onCapture }: QuickCaptureBarProps) {
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    try {
      await onCapture(trimmed);
      setTitle('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center gap-2 rounded-2xl border p-2 shadow-sm transition-colors ${
        isDark
          ? 'border-[#332d2a] bg-[#25211f]'
          : 'border-[#dfd7cf] bg-[#fbf9f6]'
      }`}
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Tuangkan ide, tugas, atau catatan cepat... (Enter untuk simpan ke Inbox)"
        disabled={submitting}
        className={`min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none ${
          isDark
            ? 'text-[#f5f0eb] placeholder:text-[#8c817b]'
            : 'text-[#281c1d] placeholder:text-[#8a7f7a]'
        }`}
      />
      <button
        type="submit"
        disabled={submitting || !title.trim()}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition-all disabled:opacity-45 ${
          isDark
            ? 'bg-[#f5f0eb] text-[#1c1918] hover:bg-[#e7dfd7]'
            : 'bg-[#281c1d] text-[#fffcfa] hover:bg-[#3d2d2e]'
        }`}
      >
        {submitting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Plus className="h-3.5 w-3.5" />
        )}
        Simpan
      </button>
    </form>
  );
}
