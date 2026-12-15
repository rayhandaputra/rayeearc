import type { ActionFunction, ActionFunctionArgs } from 'react-router';
import type { ZodTypeAny } from 'zod';
import { getPermissions } from './auth';

export type ActionContext = {
  params: ActionFunctionArgs['params'];
  clientIp: string;
};

export type ActionRateLimitConfig = {
  windowMs: number;
  max: number;
  key?: (request: Request, params: ActionFunctionArgs['params'], clientIp: string) => string;
};

export type ActionDefinition = {
  can: string;
  schema?: ZodTypeAny;
  honeypotField?: string;
  rateLimit?: ActionRateLimitConfig;
  run: (
    request: Request,
    data: Record<string, unknown>,
    context: ActionContext,
  ) => Promise<unknown>;
};

const rateLimitStore = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'local';
}

function checkRateLimit(key: string, windowMs: number, max: number): boolean {
  const now = Date.now();
  const prev = rateLimitStore.get(key) ?? [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= max) {
    rateLimitStore.set(key, active);
    return false;
  }
  active.push(now);
  rateLimitStore.set(key, active);
  return true;
}

async function parseActionPayload(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const raw = (await request.json().catch(() => ({}))) as unknown;
    return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  }
  const formData = await request.formData();
  return Object.fromEntries(formData.entries());
}

/**
 * Pemetaan `intent -> { can, schema?, rateLimit?, run }` untuk React Router action.
 * Gunakan `can: 'public'` untuk form publik (RSVP, ucapan) dengan validasi Zod,
 * honeypot, dan rate limit per IP + slug.
 * @example export const action = defineActions({ 'rsvp-submit': { can: 'public', schema, run } });
 */
export const defineActions =
  (map: Record<string, ActionDefinition>): ActionFunction =>
  async ({ request, params }) => {
    const rawPayload = await parseActionPayload(request);
    const { intent, ...rest } = rawPayload;
    const item = map[String(intent ?? '')];
    if (!item) {
      return Response.json({ ok: false, error: 'Aksi tidak dikenal' }, { status: 400 });
    }

    if (item.can !== 'public') {
      const permissions = await getPermissions(request);
      if (!permissions.includes(item.can)) {
        return Response.json({ ok: false, error: 'Tidak diizinkan' }, { status: 403 });
      }
    }

    const clientIp = getClientIp(request);

    if (item.honeypotField) {
      const trap = rest[item.honeypotField];
      if (typeof trap === 'string' && trap.trim().length > 0) {
        return Response.json({ ok: false, error: 'Permintaan tidak valid' }, { status: 400 });
      }
    }

    if (item.rateLimit) {
      const rateKey = item.rateLimit.key
        ? item.rateLimit.key(request, params, clientIp)
        : `${String(intent)}:${clientIp}:${params.slug ?? ''}`;
      if (!checkRateLimit(rateKey, item.rateLimit.windowMs, item.rateLimit.max)) {
        return Response.json(
          { ok: false, error: 'Terlalu banyak permintaan, coba beberapa saat lagi.' },
          { status: 429 },
        );
      }
    }

    let validatedData: Record<string, unknown> = rest;
    if (item.schema) {
      const parsed = item.schema.safeParse(rest);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0]?.message || 'Data tidak valid';
        return Response.json(
          { ok: false, error: firstIssue, issues: parsed.error.flatten() },
          { status: 400 },
        );
      }
      validatedData = parsed.data as Record<string, unknown>;
    }

    try {
      return Response.json(await item.run(request, validatedData, { params, clientIp }));
    } catch (e) {
      if (e instanceof Response) throw e;
      return Response.json({ ok: false, error: 'Gagal memproses' }, { status: 500 });
    }
  };
