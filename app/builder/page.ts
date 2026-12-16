import { useLoaderData } from 'react-router';
import type { Block } from './node';

/**
 * Factory halaman ber-RBAC untuk dashboard & modul internal.
 * @example export default createPage<OrderData>((data) => UI.Layout('Pesanan').body(...))
 */
export function createPage<T extends { permissions?: string[] }>(view: (data: T) => Block) {
  return function ModulePage() {
    const data = (useLoaderData() as T | undefined) ?? ({} as T);
    const permissions = data.permissions ?? [];
    return view(data).build((p) => permissions.includes(p));
  };
}

type PublicInvitationShape = {
  invitation: {
    data: {
      features: Record<string, boolean>;
    };
  };
};

/**
 * Factory halaman publik tanpa login (e.g. `/u/:slug`).
 * `.can('gift')` dipetakan ke `invitation.data.features['gift']`.
 * @example export default createPublicPage<InvitationPageData>(renderTemplate);
 */
export function createPublicPage<T extends PublicInvitationShape>(view: (data: T) => Block) {
  return function PublicModulePage() {
    const data = useLoaderData() as T;
    const features = data.invitation?.data?.features ?? {};
    return view(data).build((p) => p === 'public' || Boolean(features[p]));
  };
}
