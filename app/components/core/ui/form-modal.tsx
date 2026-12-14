import { lazy, Suspense, useState } from 'react';
import type { Field } from '~/builder/types';

const Dialog = lazy(() => import('./form-modal-dialog'));

type FormModalProps = {
  label: string;
  intent: string;
  fields: Field[];
};

export function FormModal({ label, intent, fields }: FormModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-[var(--color-primary)] px-3.5 py-1.5 text-sm font-medium text-slate-100 hover:opacity-90 transition-opacity"
      >
        {label}
      </button>
      {open && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 text-sm text-slate-100">
              Memuat...
            </div>
          }
        >
          <Dialog
            label={label}
            intent={intent}
            fields={fields}
            onClose={() => setOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}
