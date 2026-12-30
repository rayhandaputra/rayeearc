const BIO_ENABLED_KEY = 'rayeearc_bio_lock_enabled';
const BIO_CRED_KEY = 'rayeearc_bio_cred_id';
const PIN_CODE_KEY = 'rayeearc_pin_code';
const UNLOCK_AT_KEY = 'rayeearc_unlocked_at';
const AUTO_LOCK_MS = 15 * 60 * 1000; // 15 menit

export function isBiometricSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.PublicKeyCredential !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.credentials)
  );
}

export function isBiometricLockEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(BIO_ENABLED_KEY) === '1' && Boolean(localStorage.getItem(BIO_CRED_KEY));
}

export function isPinLockEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(localStorage.getItem(PIN_CODE_KEY)) || isBiometricLockEnabled();
}

export function shouldShowLockGate(): boolean {
  if (typeof window === 'undefined') return false;
  if (!isPinLockEnabled()) return false;
  const last = Number(sessionStorage.getItem(UNLOCK_AT_KEY) || '0');
  if (!last) return true;
  return Date.now() - last > AUTO_LOCK_MS;
}

export function markUnlockedNow() {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(UNLOCK_AT_KEY, String(Date.now()));
}

export function getSavedPin(): string {
  if (typeof window === 'undefined') return '1234';
  return localStorage.getItem(PIN_CODE_KEY) || '1234';
}

export function setSavedPin(pin: string) {
  if (typeof window === 'undefined') return;
  if (/^\d{4}$/.test(pin)) {
    localStorage.setItem(PIN_CODE_KEY, pin);
  }
}

export function verifyPinCode(pin: string): boolean {
  return pin === getSavedPin();
}

function toBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function enableBiometricLock(userLabel: string): Promise<{ ok: boolean; error?: string }> {
  if (!isBiometricSupported()) {
    return { ok: false, error: 'Perangkat/browser tidak mendukung WebAuthn biometrik.' };
  }
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userId = crypto.getRandomValues(new Uint8Array(16));
    const cred = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'Nurafin · RayeeArc' },
        user: {
          id: userId,
          name: userLabel || 'rayeearc-user',
          displayName: userLabel || 'Pengguna RayeeArc',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!cred) return { ok: false, error: 'Pendaftaran biometrik dibatalkan.' };
    localStorage.setItem(BIO_CRED_KEY, toBase64Url(cred.rawId));
    localStorage.setItem(BIO_ENABLED_KEY, '1');
    if (!localStorage.getItem(PIN_CODE_KEY)) {
      localStorage.setItem(PIN_CODE_KEY, '1234');
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal mengaktifkan kunci biometrik.',
    };
  }
}

export function disableBiometricLock() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(BIO_ENABLED_KEY);
  localStorage.removeItem(BIO_CRED_KEY);
  localStorage.removeItem(PIN_CODE_KEY);
  sessionStorage.removeItem(UNLOCK_AT_KEY);
}

export async function verifyBiometricUnlock(): Promise<{ ok: boolean; error?: string }> {
  const credId = typeof window !== 'undefined' ? localStorage.getItem(BIO_CRED_KEY) : null;
  if (!credId || !isBiometricSupported()) return { ok: true };
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const idBytes = fromBase64Url(credId);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            type: 'public-key',
            id: idBytes.buffer as ArrayBuffer,
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    });
    if (assertion) markUnlockedNow();
    return { ok: Boolean(assertion) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Verifikasi biometrik dibatalkan.',
    };
  }
}
