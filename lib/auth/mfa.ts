import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import type { Role } from '@/lib/permissions/roles';

export const MFA_REQUIRED_ROLES: readonly Role[] = ['SUPER_ADMIN', 'ADMIN'];

/**
 * Kebijakan MFA untuk halaman dashboard.
 *
 * Production-only agar development/testing tetap dapat memakai akun dummy
 * tanpa TOTP. Profil dikecualikan supaya pengguna dapat melakukan enrolment.
 */
export function requiresMfaEnrollment(input: {
  role: Role;
  twoFactorEnabled: boolean;
  pathname: string | null;
  nodeEnv: string | undefined;
}): boolean {
  if (input.nodeEnv !== 'production') return false;
  if (!MFA_REQUIRED_ROLES.includes(input.role)) return false;
  if (input.twoFactorEnabled) return false;

  const pathname = input.pathname ?? '';
  return pathname !== '/dashboard/profile' && !pathname.startsWith('/dashboard/profile/');
}

export async function getTwoFactorEnabled(userId: string): Promise<boolean> {
  const [row] = await getDb()
    .select({ enabled: users.twoFactorEnabled })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return Boolean(row?.enabled);
}
