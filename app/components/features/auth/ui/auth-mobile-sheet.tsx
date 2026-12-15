import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Link } from 'react-router';
import type { AuthFormController } from '../hooks/use-auth-form';
import type { AuthConfig, AuthPortalShowcase } from '../types';
import { AuthFeedback } from './auth-feedback';
import { AuthOceanArt } from './auth-ocean-art';
import { AuthSocialButtons } from './auth-social-buttons';

interface AuthMobileSheetProps {
  config: AuthConfig;
  showcase: AuthPortalShowcase;
  auth: AuthFormController;
}

export function AuthMobileSheet({
  config,
  showcase,
  auth,
}: AuthMobileSheetProps) {
  const {
    mode,
    showPassword,
    email,
    password,
    isLoading,
    activeProvider,
    error,
    success,
    setEmail,
    setPassword,
    switchMode,
    toggleShowPassword,
    handleQuickLogin,
    handleSubmit,
  } = auth;

  return (
    <section className="flex min-h-screen w-full flex-col bg-[var(--kn-bg)] lg:hidden">
      {/* Top Full-Bleed Atmospheric Hero */}
      <header className="relative flex min-h-[224px] flex-col justify-between overflow-hidden bg-[var(--kn-panel-bg)] px-5 pt-4 pb-11 text-[var(--kn-on-dark)]">
        <AuthOceanArt filterId="kn-ocean-mobile" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            to={config.backLinkHref}
            aria-label={config.backLinkText}
            className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>

          <Link
            to={showcase.skipHref}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap shrink-0 px-2 text-sm font-medium text-white/90 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            {showcase.skipText}
          </Link>
        </div>

        <div className="relative z-10 mt-6">
          <h1 className="text-balance text-[26px] font-extrabold leading-tight tracking-[-0.025em] text-white">
            {mode === 'signin' && showcase.mobileTitle}
            {mode === 'forgot' && 'Reset Kata Sandi'}
            {mode === 'magic' && 'Masuk Tanpa Sandi'}
          </h1>
          <p className="mt-1 text-sm text-white/85">
            {mode === 'signin' && showcase.mobileSubtitle}
            {mode === 'forgot' &&
              'Masukkan email Anda untuk memulihkan akses akun.'}
            {mode === 'magic' &&
              'Kirim tautan masuk sekali pakai ke email Anda.'}
          </p>
        </div>
      </header>

      {/* Overlapping Rounded-Top White Bottom Sheet */}
      <div className="relative z-10 -mt-6 flex flex-1 flex-col justify-between rounded-t-[28px] bg-[var(--kn-bg)] px-6 pt-3 pb-8 shadow-[0_-10px_32px_rgba(3,18,22,0.14)]">
        <div>
          <div
            aria-hidden="true"
            className="mx-auto mb-5 h-1 w-10 rounded-full bg-[var(--kn-border)]"
          />

          <div className="mx-auto w-full max-w-md space-y-5">
            <AuthFeedback error={error} success={success} />

            {mode === 'signin' && (
              <>
                <AuthSocialButtons
                  config={config}
                  isLoading={isLoading}
                  activeProvider={activeProvider}
                  onQuickLogin={handleQuickLogin}
                />

                <div className="flex items-center gap-3 py-0.5">
                  <span className="h-px flex-1 bg-[var(--kn-border)]" />
                  <span className="text-xs font-medium text-[var(--kn-text-muted)] whitespace-nowrap">
                    {config.socialDividerText}
                  </span>
                  <span className="h-px flex-1 bg-[var(--kn-border)]" />
                </div>
              </>
            )}

            <form className="space-y-3" onSubmit={handleSubmit} noValidate>
              <label className="flex h-12 items-center gap-3 rounded-xl border border-transparent bg-[var(--kn-input-well)] px-3.5 transition-colors duration-150 focus-within:border-[var(--kn-teal)] focus-within:bg-[var(--kn-card-bg)]">
                <Mail
                  className="h-4 w-4 shrink-0 text-[var(--kn-text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="kn-mobile-email"
                  type="email"
                  autoComplete="email"
                  aria-label={config.emailLabel}
                  placeholder={config.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-full w-full bg-transparent text-sm text-[var(--kn-text)] placeholder:text-[var(--kn-text-muted)] focus:outline-none"
                />
              </label>

              {mode === 'signin' && (
                <label className="flex h-12 items-center gap-3 rounded-xl border border-transparent bg-[var(--kn-input-well)] pl-3.5 pr-1 transition-colors duration-150 focus-within:border-[var(--kn-teal)] focus-within:bg-[var(--kn-card-bg)]">
                  <Lock
                    className="h-4 w-4 shrink-0 text-[var(--kn-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="kn-mobile-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    aria-label={config.passwordLabel}
                    placeholder={config.passwordPlaceholder}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-full w-full bg-transparent text-sm text-[var(--kn-text)] placeholder:text-[var(--kn-text-muted)] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    onClick={toggleShowPassword}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[var(--kn-text-muted)] transition-colors hover:text-[var(--kn-text)] focus-visible:outline-2 focus-visible:outline-[var(--kn-teal)]"
                  >
                    {showPassword ? (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </label>
              )}

              {mode === 'signin' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="min-h-[36px] text-xs font-semibold text-[var(--kn-teal)] transition-colors hover:underline"
                  >
                    {config.forgotPasswordText}
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full rounded-xl bg-[var(--kn-ink)] px-4 text-sm font-semibold text-[var(--kn-on-dark)] shadow-sm transition-all duration-150 hover:bg-[var(--kn-ink-hover)] active:scale-[0.99] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kn-ink)] whitespace-nowrap"
              >
                {isLoading && !activeProvider
                  ? 'Memproses...'
                  : mode === 'signin'
                    ? config.submitText
                    : mode === 'forgot'
                      ? 'Kirim Instruksi Reset'
                      : 'Kirim Tautan Masuk'}
              </button>

              {mode !== 'signin' && (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="flex h-11 w-full items-center justify-center rounded-xl border border-[var(--kn-border)] bg-[var(--kn-card-bg)] px-4 text-xs font-semibold text-[var(--kn-text)] transition-colors hover:bg-[var(--kn-teal-soft)]/45"
                >
                  Kembali masuk dengan kata sandi
                </button>
              )}
            </form>
          </div>
        </div>

        <p className="mt-7 text-center text-xs text-[var(--kn-text-muted)]">
          {config.registerPrompt}{' '}
          <Link
            to={config.registerHref}
            className="font-semibold text-[var(--kn-ink)] hover:underline"
          >
            {config.registerLinkText}
          </Link>
        </p>
      </div>
    </section>
  );
}
