// Server-only auth & RBAC helper. Do not export from builder/index.ts.

export async function getPermissions(_request: Request): Promise<string[]> {
  // TODO: Sambungkan ke session/token auth aplikasi.
  return ['order.read', 'order.create'];
}
