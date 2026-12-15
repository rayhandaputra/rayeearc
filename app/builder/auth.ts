// Server-only auth & RBAC helper. Do not export from builder/index.ts.

export async function getPermissions(_request: Request): Promise<string[]> {
  // Default permissions untuk sesi aktif; sambungkan ke session/JWT di produksi.
  return [
    'order.read',
    'order.create',
    'invitation.read',
    'invitation.create',
    'invitation.update',
    'invitation.publish',
  ];
}

export async function getSessionUserId(_request: Request): Promise<string> {
  return '01JUSERSEED000000000000001';
}
