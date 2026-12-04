import { PatientProfileTabs } from '@/components/patient/patient-profile-tabs';
import { StaffProfileForm } from '@/components/dashboard/staff-profile-form';
import { EmailVerificationCard } from '@/components/auth/email-verification-card';
import { TwoFactorCard } from '@/components/auth/two-factor-card';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-page-header';
import { requireSession } from '@/lib/auth/require-session';
import { getTwoFactorEnabled } from '@/lib/auth/mfa';
import { PERMISSIONS, requirePermission } from '@/lib/permissions';
import { getCurrentPatientProfile } from '@/server/queries/patient-profile';
import { getCurrentStaffProfile } from '@/server/queries/staff-profile';
import { UserRound } from 'lucide-react';

function formatDateForInput(value: Date | null | undefined) {
  return value ? value.toISOString().slice(0, 10) : '';
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; mfa?: string; verify?: string }>;
}) {
  const { session, role } = await requireSession({ redirectToLogin: true });
  const { tab, mfa, verify } = await searchParams;
  const initialTab = ['identitas', 'alamat', 'darurat', 'keamanan'].includes(tab ?? '')
    ? (tab as 'identitas' | 'alamat' | 'darurat' | 'keamanan')
    : 'identitas';
  const header = (
    <DashboardPageHeader
      title="Data Saya"
      description={
        role === 'USER'
          ? 'Kelola identitas, alamat, kontak darurat, dan keamanan akun.'
          : 'Perbarui foto profil, nama, kontak, dan keamanan akun Anda.'
      }
      breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Data Saya' }]}
      icon={<UserRound />}
    />
  );

  const verificationBanner =
    verify === 'required' ? (
      <div
        role="alert"
        className="rounded-2xl border border-[var(--hafta-org-200)] bg-[var(--hafta-50)] p-4 text-sm leading-relaxed text-foreground"
      >
        <p className="font-bold">Verifikasi email diperlukan</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Verifikasi email sebelum melakukan operasi sensitif seperti menyimpan data,
          mengunggah dokumen, atau mencetak rekam medis.
        </p>
      </div>
    ) : null;

  if (role === 'USER') {
    await requirePermission(PERMISSIONS.PATIENT_UPDATE_DEMOGRAPHICS);
    const profile = await getCurrentPatientProfile(session.user.id);
    return (
      <div className="space-y-4 sm:space-y-5">
        {header}
        {verificationBanner}
        <PatientProfileTabs
          initialTab={initialTab}
          email={session.user.email}
          userName={session.user.name ?? ''}
          emailVerified={Boolean(session.user.emailVerified)}
          initialAvatarUrl={profile?.avatarKey ?? null}
          initialValues={{
            fullName: profile?.fullName ?? session.user.name ?? '',
            preferredName: profile?.preferredName ?? '',
            phone: profile?.phone ?? '',
            gender: (profile?.gender as 'MALE' | 'FEMALE' | 'OTHER' | undefined) ?? 'MALE',
            medicalRecordNumber: profile?.medicalRecordNumber ?? '',
            dateOfBirth: formatDateForInput(profile?.dateOfBirth),
            occupation: profile?.occupation ?? '',
            addressLine: profile?.addressLine ?? '',
            addressProvince: profile?.addressProvince ?? '',
            addressCity: profile?.addressCity ?? '',
            emergencyContactName: profile?.emergencyContactName ?? '',
            emergencyContactRelationship: profile?.emergencyContactRelationship ?? '',
            emergencyContactPhone: profile?.emergencyContactPhone ?? '',
            avatarKey: profile?.avatarKey ?? '',
          }}
        />
      </div>
    );
  }

  const profile = await getCurrentStaffProfile();
  const twoFactorEnabled = await getTwoFactorEnabled(session.user.id);
  return (
    <div className="space-y-4 sm:space-y-5">
      {header}
      {verificationBanner}
      {mfa === 'required' ? (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--hafta-org-200)] bg-[var(--hafta-50)] p-4 text-sm leading-relaxed text-foreground"
        >
          <p className="font-bold">Aktifkan autentikasi dua faktor</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Akun administrator wajib mengaktifkan MFA sebelum mengakses dashboard
            production. Selesaikan pengaturan di bawah, lalu muat ulang halaman.
          </p>
        </div>
      ) : null}
      <EmailVerificationCard
        email={session.user.email}
        verified={Boolean(session.user.emailVerified)}
      />
      <TwoFactorCard enabled={twoFactorEnabled} />
      <StaffProfileForm initial={profile} />
    </div>
  );
}
