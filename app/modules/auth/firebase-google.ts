import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey:
    (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) ||
    'AIzaSyCsm3LWyvaXjyedSdAHoyQPCbHoecZyPsc',
  authDomain:
    (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ||
    'rnd-media.firebaseapp.com',
  projectId:
    (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined) || 'rnd-media',
  storageBucket:
    (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) ||
    'rnd-media.firebasestorage.app',
  messagingSenderId:
    (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined) ||
    '1082775312917',
  appId:
    (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) ||
    '1:1082775312917:web:f2979d208daa236005cc1c',
  measurementId:
    (import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined) || 'G-V1TN40Q051',
};

function getFirebaseAuth() {
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  return { auth: getAuth(app), provider: new GoogleAuthProvider() };
}

function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.matchMedia?.('(display-mode: minimal-ui)')?.matches
  );
}

export function isGoogleSsoConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

export async function getGoogleRedirectIdToken(): Promise<string | null> {
  try {
    const { auth } = getFirebaseAuth();
    const result = await getRedirectResult(auth);
    if (!result?.user) return null;
    return result.user.getIdToken();
  } catch {
    return null;
  }
}

export async function signInWithGoogleIdToken(): Promise<{
  idToken: string | null;
  redirecting?: boolean;
  error: string | null;
}> {
  try {
    const { auth, provider } = getFirebaseAuth();
    if (isStandalonePwa()) {
      await signInWithRedirect(auth, provider);
      return { idToken: null, redirecting: true, error: null };
    }
    const result = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken();
    return { idToken, error: null };
  } catch (err) {
    return {
      idToken: null,
      error: err instanceof Error ? err.message : 'Login Google dibatalkan atau gagal.',
    };
  }
}
