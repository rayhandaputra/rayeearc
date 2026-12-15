import { useEffect } from 'react';
import { useFetcher } from 'react-router';
import { X } from 'lucide-react';
import type { Field } from '~/builder/types';

type DialogProps = {
  label: string;
  intent: string;
  fields: Field[];
  onClose: () => void;
};

type ActionResponse = {
  ok?: boolean;
  error?: string;
};

export default function FormModalDialog({ label, intent, fields, onClose }: DialogProps) {
  const fetcher = useFetcher<ActionResponse>();
  const isSubmitting = fetcher.state !== 'idle';
  const error = fetcher.data?.error;

  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data?.ok) {
      onClose();
    }
  }, [fetcher.state, fetcher.data, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-card rounded-[var(--radius-base)] shadow-xl border border-hairline overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-hairline">
          <h3 className="text-base font-semibold text-slate-100">{label}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-subtle hover:bg-neutral/10 hover:text-slate-400"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <fetcher.Form method="post" className="p-5 space-y-4">
          <input type="hidden" name="intent" value={intent} />

          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 border border-red-200">
              {error}
            </div>
          )}

          {fields.map((field) => (
            <div key={field.name} className="space-y-1.5">
              <label
                htmlFor={field.name}
                className="block text-sm font-medium text-slate-300"
              >
                {field.label}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  id={field.name}
                  name={field.name}
                  required={field.required}
                  placeholder={field.placeholder}
                  rows={3}
                  className="w-full rounded-lg border border-hairline px-3 py-2 text-sm text-slate-100 focus:border-[var(--color-primary)] focus:outline-none"
                />
              ) : field.type === 'select' ? (
                <select
                  id={field.name}
                  name={field.name}
                  required={field.required}
                  className="w-full rounded-lg border border-hairline bg-card px-3 py-2 text-sm text-slate-100 focus:border-[var(--color-primary)] focus:outline-none"
                >
                  {(field.options ?? []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  required={field.required}
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-hairline px-3 py-2 text-sm text-slate-100 focus:border-[var(--color-primary)] focus:outline-none"
                />
              )}
            </div>
          ))}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:bg-neutral/10"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-slate-100 hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </fetcher.Form>
      </div>
    </div>
  );
}
