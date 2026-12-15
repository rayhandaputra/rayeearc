import { ArrowLeft, Eye, EyeOff, Mail } from 'lucide-react';
import { Link } from 'react-router';
import type { AuthFormController } from '../hooks/use-auth-form';
import type { AuthConfig } from '../types';
import { AuthFeedback } from './auth-feedback';

interface AuthDesktopFormProps {
  config: AuthConfig;
  auth: AuthFormController;
}

export function AuthDesktopForm({ config, auth }: AuthDesktopFormProps) {
  const {
    mode,
    showPassword,
    email,
    password,
    remember,
    isLoading,
    error,
    success,
    setEmail,
    setPassword,
    setRemember,
    switchMode,
    toggleShowPassword,
    handleSubmit,
  } = auth;

  return (
    <section className="hidden flex-col justify-between bg-[var(--kn-bg)] px-10 py-8 lg:flex xl:px-14 xl:py-10">
      {/* Top Quiet Return Navigation */}
      <div className="flex items-center justify-end">
        <Link
          to={config.backLinkHref}
          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-semibold text-[var(--kn-text-muted)] transition-colors hover:text-[var(--kn-teal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kn-teal)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{config.backLinkText}</span>
        </Link>
      </div>

      {/* Centered Form Container */}
      <div className="mx-auto my-auto w-full max-w-[368px]">
        <div>
          <h1 className="text-balance text-[30px] font-extrabold leading-tight tracking-[-0.025em] text-[var(--kn-text)]">
            {mode === 'signin' && config.heading}
            {mode === 'forgot' && 'Reset Kata Sandi'}
            {mode === 'magic' && 'Masuk Tanpa Kata Sandi'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--kn-text-muted)]">
            {mode === 'signin' && config.subheading}
            {mode === 'forgot' &&
              'Masukkan email terdaftar Anda untuk menerima tautan pemulihan akun.'}
            {mode === 'magic' &&
              'Kami akan mengirimkan tautan masuk instan ke kotak masuk email Anda.'}
          </p>
        </div>

        <form className="mt-7 space-y-4" onSubmit={handleSubmit} noValidate>
          <AuthFeedback error={error} success={success} />

          <div>
            <label
              htmlFor="kn-desktop-email"
              className="block text-xs font-semibold text-[var(--kn-text)]"
            >
              {config.emailLabel}
            </label>
            <input
              id="kn-desktop-email"
              type="email"
              autoComplete="email"
              placeholder={config.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[var(--kn-border)] bg-[var(--kn-card-bg)] px-3.5 text-sm text-[var(--kn-text)] placeholder:text-[var(--kn-text-subtle)] transition-colors duration-150 focus:border-[var(--kn-teal)] focus:ring-2 focus:ring-[var(--kn-teal)]/15 focus:outline-none"
            />
          </div>

          {mode === 'signin' && (
            <div>
              <label
                htmlFor="kn-desktop-password"
                className="block text-xs font-semibold text-[var(--kn-text)]"
              >
                {config.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="kn-desktop-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={config.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--kn-border)] bg-[var(--kn-card-bg)] pl-3.5 pr-11 text-sm text-[var(--kn-text)] placeholder:text-[var(--kn-text-subtle)] transition-colors duration-150 focus:border-[var(--kn-teal)] focus:ring-2 focus:ring-[var(--kn-teal)]/15 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                  onClick={toggleShowPassword}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--kn-text-subtle)] transition-colors hover:text-[var(--kn-text)] focus-visible:outline-2 focus-visible:outline-[var(--kn-teal)]"
                >
                  {showPassword ? (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          )}

          {mode === 'signin' && (
            <div className="flex items-center justify-between gap-3 pt-0.5">
              <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-[var(--kn-text-muted)] select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--kn-border)] accent-[var(--kn-teal)]"
                />
                <span>{config.rememberText}</span>
              </label>

              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="min-h-[36px] whitespace-nowrap shrink-0 text-xs font-semibold text-[var(--kn-teal)] transition-colors hover:text-[var(--kn-teal-hover)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--kn-teal)]"
              >
                {config.forgotPasswordText}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="h-11 w-full rounded-xl bg-[var(--kn-teal)] px-4 text-sm font-semibold text-[var(--kn-on-dark)] shadow-sm transition-all duration-150 hover:bg-[var(--kn-teal-hover)] active:scale-[0.99] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kn-teal)] whitespace-nowrap"
          >
            {isLoading
              ? 'Memproses...'
              : mode === 'signin'
                ? config.submitText
                : mode === 'forgot'
                  ? 'Kirim Instruksi Reset'
                  : 'Kirim Tautan Masuk'}
          </button>

          <button
            type="button"
            onClick={() => switchMode(mode === 'signin' ? 'magic' : 'signin')}
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--kn-border)] bg-[var(--kn-card-bg)] px-4 text-sm font-semibold text-[var(--kn-text)] transition-colors duration-150 hover:bg-[var(--kn-teal-soft)]/50 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kn-teal)] whitespace-nowrap"
          >
            {mode === 'signin' ? (
              <>
                <Mail className="h-4 w-4 text-[var(--kn-teal)]" aria-hidden="true" />
                <span>{config.magicLinkText}</span>
              </>
            ) : (
              <span>Kembali masuk dengan kata sandi</span>
            )}
          </button>
        </form>
      </div>

      {/* Bottom Account Registration Link */}
      <p className="text-center text-xs text-[var(--kn-text-muted)]">
        {config.registerPrompt}{' '}
        <Link
          to={config.registerHref}
          className="font-semibold text-[var(--kn-teal)] transition-colors hover:text-[var(--kn-teal-hover)] hover:underline"
        >
          {config.registerLinkText}
        </Link>
      </p>
    </section>
  );
}
