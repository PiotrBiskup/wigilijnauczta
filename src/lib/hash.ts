/** Must match scripts/set-password.mjs */
export const SALT = 'wigilijna-uczta-2026|';
export const normalizePassword = (p: string) => p.trim().toLowerCase();

export async function eventIdFromPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(SALT + normalizePassword(password));
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
