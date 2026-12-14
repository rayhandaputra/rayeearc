const ALIASES: Record<string, string> = {
  mode: 'm',
  domain: 'd',
  page: 'p',
  sort: 's',
  tab: 't',
  filter: 'f',
};

const UNALIASES: Record<string, string> = Object.fromEntries(
  Object.entries(ALIASES).map(([long, short]) => [short, long]),
);

// Fallback hanya untuk dev; set VITE_QUERY_SECRET di env untuk build produksi.
const QUERY_SECRET = import.meta.env.VITE_QUERY_SECRET ?? 'rayeearc-dev-secret';

export type QueryParams = Record<string, string>;

/** @example encodeQuery({ mode: 'focus', domain: 'Trading' }) → q=dawhkdah */
export function encodeQuery(params: QueryParams): string {
  const entries = Object.entries(params)
    .filter(([, value]) => value !== '' && value != null)
    .map(([key, value]) => [ALIASES[key] ?? key, value])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

  const compact = new URLSearchParams(entries).toString();
  const data = new TextEncoder().encode(compact);
  const seed = (seedFrom(QUERY_SECRET) ^ seedFrom(compact)) >>> 0;
  const stream = keystream(seed, data.length);
  const cipher = data.map((byte, i) => byte ^ stream[i]);

  const payload = new Uint8Array(4 + cipher.length);
  new DataView(payload.buffer).setUint32(0, seed);
  payload.set(cipher, 4);
  return toBase64Url(payload);
}

/** @example decodeQuery('dawhkdah') → { mode: 'focus', domain: 'Trading' } */
export function decodeQuery(token: string | null): QueryParams {
  if (!token) return {};
  const payload = fromBase64Url(token);
  if (!payload || payload.length < 4) return {};

  const seed = new DataView(payload.buffer, payload.byteOffset, 4).getUint32(0);
  const cipher = payload.slice(4);
  const stream = keystream(seed, cipher.length);
  const data = cipher.map((byte, i) => byte ^ stream[i]);

  let compact: string;
  try {
    compact = new TextDecoder().decode(data);
  } catch {
    return {};
  }
  if ((seedFrom(QUERY_SECRET) ^ seedFrom(compact)) >>> 0 !== seed) return {};

  const params: QueryParams = {};
  for (const [key, value] of new URLSearchParams(compact)) {
    params[UNALIASES[key] ?? key] = value;
  }
  return params;
}

function seedFrom(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function keystream(seed: number, length: number): Uint8Array {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = Math.floor(next() * 256);
  }
  return bytes;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): Uint8Array | null {
  try {
    const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}
