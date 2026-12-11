'use client';

import { ChangePasswordForm } from '@/components/dashboard/change-password-form';
import { CreateUserForm } from '@/components/dashboard/create-user-form';
import { CreatePatientForm } from '@/components/dashboard/create-patient-form';
import { TwoFactorCard } from '@/components/auth/two-factor-card';
import { PasswordField } from '@/components/auth/password-field';

export default function PasswordVerifyPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-10 px-4 py-10">
      <section data-verify="change-password">
        <h2 className="mb-4 text-lg font-bold">Change password</h2>
        <ChangePasswordForm />
      </section>
      <section data-verify="create-user">
        <h2 className="mb-4 text-lg font-bold">Create user</h2>
        <CreateUserForm canCreateStaffAccounts={false} />
      </section>
      <section data-verify="create-patient">
        <h2 className="mb-4 text-lg font-bold">Create patient</h2>
        <CreatePatientForm userOptions={[]} isOpen onClose={() => {}} />
      </section>
      <section data-verify="two-factor">
        <h2 className="mb-4 text-lg font-bold">Two factor</h2>
        <TwoFactorCard enabled={false} />
      </section>
      <section data-verify="auth-field">
        <h2 className="mb-4 text-lg font-bold">Auth field</h2>
        <PasswordField
          id="verify-password"
          name="verify-password"
          label="Kata sandi"
          description="Field verifikasi komponen auth."
          showStrength
        />
      </section>
    </main>
  );
}
