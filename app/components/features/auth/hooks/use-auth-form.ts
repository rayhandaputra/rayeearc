import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import type { AuthConfig, AuthMode, AuthQuickProvider } from '../types';

const REMEMBER_STORAGE_KEY = 'kn_remembered_email';

const validateEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export function useAuthForm(config: AuthConfig) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeProvider, setActiveProvider] =
    useState<AuthQuickProvider | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(REMEMBER_STORAGE_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRemember(true);
      }
    } catch {
      /* abaikan jika storage tidak tersedia */
    }
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setSuccess('');
  };

  const toggleShowPassword = () => setShowPassword((prev) => !prev);

  const handleQuickLogin = async (provider: AuthQuickProvider) => {
    if (isLoading) return;
    setError('');
    setSuccess('');
    setActiveProvider(provider);
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    setIsLoading(false);
    setActiveProvider(null);
    setSuccess(`Terhubung via ${provider}! Mengalihkan ke workspace...`);
    setTimeout(() => navigate(config.redirectAfterLogin), 450);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'forgot') {
      if (!email.trim() || !validateEmail(email)) {
        setError('Masukkan alamat email yang valid untuk reset kata sandi.');
        return;
      }
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 450));
      setIsLoading(false);
      setSuccess(
        `Instruksi reset kata sandi telah disiapkan untuk ${email.trim()}.`,
      );
      return;
    }

    if (mode === 'magic') {
      if (!email.trim() || !validateEmail(email)) {
        setError('Masukkan alamat email yang valid untuk menerima tautan masuk.');
        return;
      }
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 450));
      setIsLoading(false);
      setSuccess(
        `Tautan masuk sekali pakai telah dikirim ke ${email.trim()}.`,
      );
      return;
    }

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Format email tidak valid.');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    try {
      if (remember) {
        localStorage.setItem(REMEMBER_STORAGE_KEY, email.trim());
      } else {
        localStorage.removeItem(REMEMBER_STORAGE_KEY);
      }
    } catch {
      /* abaikan error storage */
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setSuccess('Berhasil masuk! Mengalihkan ke workspace...');
    setIsLoading(false);
    setTimeout(() => navigate(config.redirectAfterLogin), 450);
  };

  return {
    mode,
    showPassword,
    email,
    password,
    remember,
    isLoading,
    activeProvider,
    error,
    success,
    setEmail,
    setPassword,
    setRemember,
    switchMode,
    toggleShowPassword,
    handleQuickLogin,
    handleSubmit,
  };
}

export type AuthFormController = ReturnType<typeof useAuthForm>;
