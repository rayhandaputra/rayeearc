export function isGoogleSsoConfigured(): boolean {
  const clientId =
    (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ||
    (import.meta.env.VITE_FIREBASE_GOOGLE_CLIENT_ID as string | undefined);
  return Boolean(clientId && clientId.trim().length > 0);
}

export async function signInWithGoogleIdToken(): Promise<{
  idToken: string | null;
  error: string | null;
}> {
  const clientId =
    (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ||
    (import.meta.env.VITE_FIREBASE_GOOGLE_CLIENT_ID as string | undefined);

  if (!clientId) {
    return {
      idToken: null,
      error: 'VITE_GOOGLE_CLIENT_ID belum diatur. Gunakan login email/password di bawah.',
    };
  }

  return new Promise((resolve) => {
    const startGsi = () => {
      const g = (
        window as unknown as {
          google?: {
            accounts?: {
              id?: {
                initialize: (cfg: {
                  client_id: string;
                  callback: (res: { credential?: string }) => void;
                }) => void;
                prompt: (cb?: (n: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void;
              };
            };
          };
        }
      ).google;

      if (!g?.accounts?.id) {
        resolve({ idToken: null, error: 'Google Identity Services gagal dimuat.' });
        return;
      }

      g.accounts.id.initialize({
        client_id: clientId,
        callback: (res) => {
          if (res.credential) {
            resolve({ idToken: res.credential, error: null });
          } else {
            resolve({ idToken: null, error: 'Login Google dibatalkan.' });
          }
        },
      });
      g.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          resolve({
            idToken: null,
            error: 'Popup Google tidak tampil (cek izin popup browser).',
          });
        }
      });
    };

    if ((window as unknown as { google?: unknown }).google) {
      startGsi();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = startGsi;
    script.onerror = () =>
      resolve({ idToken: null, error: 'Gagal memuat script Google Sign-In.' });
    document.head.appendChild(script);
  });
}
