import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import type { AuthConfig } from '../types';

interface AuthFormProps {
  config: AuthConfig;
}

export function AuthForm({ config }: AuthFormProps) {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Email dan kata sandi wajib diisi');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Format email tidak valid');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter');
      return;
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setSuccess('Login berhasil! Mengalihkan...');
    setIsLoading(false);
    setTimeout(() => navigate(config.redirectAfterLogin), 500);
  };

  return (
    <section className="flex flex-col justify-between bg-[var(--kn-bg)] p-6 sm:p-10">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to={config.backLinkHref}
          className="text-xl font-black tracking-tight text-[var(--kn-blue)]"
        >
          {config.siteName}
        </Link>

        <Link
          to={config.backLinkHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--kn-text-muted)] hover:text-[var(--kn-text)] transition-colors"
        >
          <span>{config.backLinkText}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Centered Login Form */}
      <div className="mx-auto my-10 w-full max-w-sm">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--kn-text)] sm:text-[26px]">
            {config.heading}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--kn-text-muted)] sm:text-sm">
            {config.subheading}
          </p>
        </div>

        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div
              className="rounded-lg border border-[var(--kn-error-border)] bg-[var(--kn-error-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--kn-error-text)]"
              role="alert"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              className="rounded-lg border border-[var(--kn-success-border)] bg-[var(--kn-success-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--kn-success-text)]"
              role="status"
            >
              {success}
            </div>
          )}

          <div>
            <label
              htmlFor="kn-email"
              className="block text-xs font-semibold text-[var(--kn-text)]"
            >
              {config.emailLabel}
            </label>
            <input
              id="kn-email"
              type="email"
              autoComplete="email"
              placeholder={config.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--kn-border)] bg-[var(--kn-card-bg)] px-3.5 text-sm text-[var(--kn-text)] placeholder:text-[var(--kn-text-subtle)] focus:border-[var(--kn-blue)] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="kn-password"
                className="block text-xs font-semibold text-[var(--kn-text)]"
              >
                {config.passwordLabel}
              </label>
              <a
                href={config.forgotPasswordHref}
                className="text-xs font-medium text-[var(--kn-blue)] hover:underline"
              >
                {config.forgotPasswordText}
              </a>
            </div>
            <div className="relative mt-1.5">
              <input
                id="kn-password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder={config.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--kn-border)] bg-[var(--kn-card-bg)] pl-3.5 pr-10 text-sm text-[var(--kn-text)] placeholder:text-[var(--kn-text-subtle)] focus:border-[var(--kn-blue)] focus:outline-none"
              />
              <button
                type="button"
                aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setShow((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--kn-text-subtle)] hover:text-[var(--kn-text)]"
              >
                {show ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--kn-text-muted)]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[var(--kn-border)] accent-[var(--kn-ink)]"
            />
            <span>{config.rememberText}</span>
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="h-10 w-full rounded-lg bg-[var(--kn-ink)] text-xs font-semibold text-[var(--kn-on-dark)] shadow-sm hover:bg-[var(--kn-ink-hover)] disabled:opacity-60 transition-colors"
          >
            {isLoading ? 'Memproses...' : config.submitText}
          </button>

          <div className="flex items-center gap-3 py-1">
            <span className="h-px flex-1 bg-[var(--kn-border)]" />
            <span className="text-[11px] font-medium text-[var(--kn-text-subtle)]">
              {config.dividerText}
            </span>
            <span className="h-px flex-1 bg-[var(--kn-border)]" />
          </div>

          <button
            type="button"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[var(--kn-border)] bg-[var(--kn-card-bg)] text-xs font-semibold text-[var(--kn-text)] shadow-2xs hover:bg-[var(--kn-panel-bg)]/50 transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-[var(--kn-text-muted)]" />
            <span>{config.magicLinkText}</span>
          </button>
        </form>
      </div>

      {/* Bottom Link */}
      <p className="text-center text-xs text-[var(--kn-text-muted)]">
        {config.registerPrompt}{' '}
        <Link
          to={config.registerHref}
          className="font-semibold text-[var(--kn-blue)] hover:underline"
        >
          {config.registerLinkText}
        </Link>
      </p>
    </section>
  );
}
