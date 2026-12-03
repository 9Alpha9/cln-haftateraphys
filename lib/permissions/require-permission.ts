import { headers } from 'next/headers';
import { requireSession } from '@/lib/auth/require-session';
import { isDashboardPath } from '@/lib/security/internal-path';
import { type Permission } from './constants';
import { authorize } from './policy';
import { redirect } from 'next/navigation';

export async function requirePermission(
  permission: Permission,
  resource?: {
    userId?: string;
    patientId?: string;
    therapistId?: string;
    status?: string;
    patientVisible?: boolean;
  },
) {
  const { session, role } = await requireSession({ redirectToLogin: true });

  const authSession = {
    user: {
      id: session.user.id,
      email: session.user.email,
      role: role,
    },
  };

  try {
    authorize({
      session: authSession,
      permission,
      resource,
    });
    return { session: authSession };
  } catch (error) {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'ForbiddenError') {
      // Tampilkan 403 eksplisit, bukan redirect diam-diam ke dashboard yang
      // membuat pengguna tidak tahu mengapa halaman tidak terbuka.
      //
      // Dari dashboard, 403 dirender DI DALAM shell dashboard agar konteks
      // navigasi tidak hilang. Halaman publik tetap memakai /forbidden.
      const pathname = (await headers()).get('x-pathname') ?? '/dashboard';
      const target = isDashboardPath(pathname) ? '/dashboard/forbidden' : '/forbidden';
      redirect(`${target}?from=${encodeURIComponent(pathname)}`);
    }
    throw error;
  }
}
