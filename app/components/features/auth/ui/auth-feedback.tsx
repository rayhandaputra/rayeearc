export function AuthFeedback({
  error,
  success,
}: {
  error: string;
  success: string;
}) {
  if (!error && !success) return null;

  return (
    <>
      {error && (
        <div
          className="rounded-xl border border-[var(--kn-error-border)] bg-[var(--kn-error-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--kn-error-text)]"
          role="alert"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          className="rounded-xl border border-[var(--kn-success-border)] bg-[var(--kn-success-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--kn-success-text)]"
          role="status"
        >
          {success}
        </div>
      )}
    </>
  );
}
