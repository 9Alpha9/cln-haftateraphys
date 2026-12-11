'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChangePasswordForm } from '@/components/dashboard/change-password-form';
import { EmailVerificationCard } from '@/components/auth/email-verification-card';
import { DatePicker } from '@/components/ui/date-picker';
import { ImageCropModal } from '@/components/ui/image-crop-modal';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useWilayahIndonesia } from '@/lib/use-wilayah-indonesia';
import type { PatientProfileInput } from '@/lib/validators/patient-profile';
import { updateCurrentPatientProfile } from '@/server/actions/patient-profile';
import { toast } from 'sonner';
import { AppSelect } from '@/components/ui/app-select';
import { Textarea } from '@/components/ui/textarea';
import {
  EMERGENCY_CONTACT_RELATIONSHIP_OPTIONS,
  OTHER_RELATIONSHIP_VALUE,
  matchEmergencyContactRelationship,
  resolveEmergencyContactRelationship,
} from '@/lib/emergency-contact';

type Props = {
  initialValues: Partial<PatientProfileInput>;
  email: string;
  initialAvatarUrl?: string | null;
  userName?: string;
  emailVerified?: boolean;
  initialTab?: SectionId;
};

type SectionId = 'identitas' | 'alamat' | 'darurat' | 'keamanan';

const SECTIONS: {
  id: SectionId;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  { id: 'identitas', label: 'Identitas Diri', description: 'Nama, kontak, dan pekerjaan', icon: UserRound },
  { id: 'alamat', label: 'Alamat Domisili', description: 'Wilayah dan alamat lengkap', icon: MapPin },
  { id: 'darurat', label: 'Kontak Darurat', description: 'Kontak yang dapat dihubungi', icon: HeartHandshake },
  { id: 'keamanan', label: 'Keamanan', description: 'Kata sandi dan akses akun', icon: Lock },
];

// Styling state (border default, active border oranye, focus ring) diwarisi
// dari komponen global Input — jangan diduplikasi di sini.
const fieldClass = 'h-11 rounded-xl bg-card text-sm shadow-none';
const labelClass = 'text-xs font-semibold text-muted-foreground';

function calculateAge(dateOfBirth?: string) {
  if (!dateOfBirth) return '-';
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return '-';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const month = today.getMonth() - birth.getMonth();
  if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) age -= 1;
  return `${age} tahun`;
}

/** Form profil + state UI untuk hubungan kontak darurat (pilihan + isian khusus). */
type PatientProfileFormValues = PatientProfileInput & {
  emergencyContactRelationshipChoice: string;
  emergencyContactRelationshipOther: string;
};

function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('flex min-w-0 flex-col gap-2', className)}>
      <span className={labelClass}>{label}</span>
      {children}
      {error ? <span className="text-[11px] font-medium text-[var(--hafta-red-600)]">{error}</span> : null}
      {!error && hint ? <span className="text-[11px] leading-relaxed text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

export function PatientProfileTabs({
  initialValues,
  email,
  initialAvatarUrl,
  userName,
  emailVerified = false,
  initialTab = 'identitas',
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(initialAvatarUrl ?? null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>(initialTab);
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    provinces,
    regencies,
    selectedProvinceId,
    setSelectedProvinceId,
    loadingProvinces,
    loadingRegencies,
  } = useWilayahIndonesia();

  const initialRelationship = matchEmergencyContactRelationship(initialValues.emergencyContactRelationship);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<PatientProfileFormValues>({
    defaultValues: {
      ...initialValues,
      avatarKey: (initialValues as { avatarKey?: string })?.avatarKey ?? initialAvatarUrl ?? '',
      emergencyContactRelationshipChoice: initialRelationship.choice,
      emergencyContactRelationshipOther: initialRelationship.other,
    },
  });

  const values = useWatch({ control }) as PatientProfileFormValues;
  const fullName = values.fullName || initialValues.fullName || userName || 'Pasien';
  const dateOfBirth = values.dateOfBirth ?? '';
  const completionFields = [
    values.fullName,
    values.phone,
    values.gender,
    values.dateOfBirth,
    values.occupation,
    values.addressProvince,
    values.addressCity,
    values.addressLine,
    values.emergencyContactName,
    resolveEmergencyContactRelationship(
      values.emergencyContactRelationshipChoice,
      values.emergencyContactRelationshipOther,
    ),
    values.emergencyContactPhone,
  ];
  const completion = Math.round(
    (completionFields.filter((value) => Boolean(String(value ?? '').trim())).length /
      completionFields.length) *
      100,
  );

  useEffect(() => {
    if (!provinces.length || selectedProvinceId) return;
    const match = provinces.find((province) => province.name === initialValues.addressProvince);
    if (match) setSelectedProvinceId(match.id);
  }, [initialValues.addressProvince, provinces, selectedProvinceId, setSelectedProvinceId]);

  function onAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Format foto harus JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Ukuran foto maksimal 10MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropSource(String(reader.result ?? ''));
    reader.onerror = () => toast.error('Gagal membaca file.');
    reader.readAsDataURL(file);
  }

  function onSubmit(data: PatientProfileFormValues) {
    const relationship = resolveEmergencyContactRelationship(
      data.emergencyContactRelationshipChoice,
      data.emergencyContactRelationshipOther,
    );
    const payload: PatientProfileInput = {
      ...data,
      emergencyContactRelationship: relationship,
    };

    startTransition(async () => {
      try {
        await updateCurrentPatientProfile(payload);
        toast.success('Profil berhasil diperbarui.');
        const nextAvatar = payload.avatarKey || avatarPreview || null;
        reset({
          ...payload,
          emergencyContactRelationshipChoice: matchEmergencyContactRelationship(relationship).choice,
          emergencyContactRelationshipOther: matchEmergencyContactRelationship(relationship).other,
        });
        setAvatarPreview(nextAvatar);
        window.dispatchEvent(new CustomEvent('hafta:avatar', { detail: { avatarUrl: nextAvatar } }));
        router.refresh();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Data profil tidak dapat disimpan. Periksa isian lalu coba lagi.';
        toast.error(message);
      }
    });
  }

  function resetForm() {
    reset({
      ...initialValues,
      avatarKey: (initialValues as { avatarKey?: string })?.avatarKey ?? initialAvatarUrl ?? '',
      emergencyContactRelationshipChoice: initialRelationship.choice,
      emergencyContactRelationshipOther: initialRelationship.other,
    });
    setAvatarPreview(initialAvatarUrl ?? null);
    const initialProvince = provinces.find((province) => province.name === initialValues.addressProvince);
    setSelectedProvinceId(initialProvince?.id ?? '');
    toast.success('Perubahan dibatalkan.');
  }

  const activeSectionMeta = SECTIONS.find((section) => section.id === activeSection) ?? SECTIONS[0];
  const ActiveSectionIcon = activeSectionMeta.icon;

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
      <aside className="min-w-0 space-y-4 lg:col-span-4 lg:sticky lg:top-[88px] lg:self-start">
        <section className="rounded-3xl border border-border bg-card p-3.5 sm:p-5">
          <div className="flex items-start gap-4">
            <div className="relative h-24 w-24 shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[var(--hafta-surface-soft)] text-2xl font-bold text-foreground ring-1 ring-border">
                {avatarPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarPreview} alt="Foto profil" className="h-full w-full object-cover" />
                ) : (
                  fullName[0]?.toUpperCase() ?? 'P'
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-0.5 -right-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[var(--hafta-900)] text-[var(--hafta-org-100)] ring-4 ring-white transition-colors hover:bg-[var(--hafta-org-100)] hover:text-foreground"
                aria-label="Ubah foto profil"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onAvatarChange}
              />
              <input type="hidden" {...register('avatarKey')} />
            </div>

            <div className="min-w-0 pt-1">
              <h2 className="truncate text-lg font-bold text-foreground">{fullName}</h2>
              <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{email}</span>
              </p>
              {avatarPreview ? (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarPreview(null);
                    setValue('avatarKey', '', { shouldDirty: true });
                    if (fileRef.current) fileRef.current.value = '';
                    toast.success('Foto dihapus. Klik Simpan Perubahan untuk menerapkan.');
                  }}
                  className="mt-2 cursor-pointer text-[11px] font-semibold text-muted-foreground transition-colors hover:text-red-600"
                >
                  Hapus Foto
                </button>
              ) : null}
            </div>
          </div>

          <span
            className={cn(
              'mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold',
              emailVerified
                ? 'bg-[var(--hafta-grn-50)] text-[var(--hafta-grn-700)]'
                : 'bg-[var(--hafta-org-50)] text-[var(--hafta-org-700)]',
            )}
          >
            <ShieldCheck className="h-3 w-3 shrink-0" />
            {emailVerified ? 'Akun terverifikasi' : 'Email belum diverifikasi'}
          </span>

          <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 rounded-2xl bg-[var(--hafta-surface-soft)] p-3 sm:p-4">
            <div>
              <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">No. RM</dt>
              <dd className="mt-1 font-mono text-xs font-bold text-foreground">
                {initialValues.medicalRecordNumber || 'Belum tersedia'}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Usia</dt>
              <dd className="mt-1 text-xs font-bold text-foreground">{calculateAge(dateOfBirth)}</dd>
            </div>
          </dl>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-muted-foreground">Kelengkapan profil</span>
              <span className="font-mono text-xs font-bold text-foreground">{completion}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-[var(--hafta-org-100)] transition-all duration-300"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Data lengkap membantu fisioterapis menyiapkan asesmen yang tepat.
            </p>
          </div>

          <nav className="mt-5 hidden gap-1.5 lg:flex lg:flex-col" aria-label="Bagian profil">
            {SECTIONS.map(({ id, label, description, icon: Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors',
                    isActive
                      ? 'bg-[var(--hafta-900)] text-white'
                      : 'text-muted-foreground hover:bg-[var(--hafta-surface-soft)] hover:text-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                      isActive
                        ? 'bg-card/10 text-[var(--hafta-org-100)]'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold">{label}</span>
                    <span
                      className={cn(
                        'mt-0.5 block truncate text-[10px]',
                        isActive ? 'text-white/60' : 'text-muted-foreground',
                      )}
                    >
                      {description}
                    </span>
                  </span>
                  <ChevronRight
                    className={cn('h-4 w-4 shrink-0', isActive ? 'text-[var(--hafta-org-100)]' : 'text-muted-foreground/50')}
                  />
                </button>
              );
            })}
          </nav>
        </section>
      </aside>

      <section className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border bg-card lg:col-span-8">
        <div className="border-b border-border p-3.5 sm:p-5">
          <div className="overflow-hidden rounded-2xl border border-border lg:hidden">
            {SECTIONS.map(({ id, label, description, icon: Icon }, index) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition-colors',
                    index > 0 && 'border-t border-border',
                    isActive ? 'bg-[var(--hafta-surface-soft)]' : 'bg-card hover:bg-[var(--hafta-50)]',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                      isActive
                        ? 'bg-[var(--hafta-900)] text-[var(--hafta-org-100)]'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-foreground">{label}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                      {description}
                    </span>
                  </span>
                  {isActive ? (
                    <Check className="h-4 w-4 shrink-0 text-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-start gap-3 lg:mt-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--hafta-org-50)] text-foreground">
              <ActiveSectionIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-foreground">{activeSectionMeta.label}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {activeSectionMeta.description}
              </p>
            </div>
          </div>
        </div>

        {activeSection === 'keamanan' ? (
          <div className="p-3.5 sm:p-8">
            <div className="mb-4">
              <EmailVerificationCard email={email} verified={emailVerified} />
            </div>
            <ChangePasswordForm />
          </div>
        ) : (
          <form className="flex flex-1 flex-col" onSubmit={handleSubmit(onSubmit)}>
            <div className="flex-1 p-3.5 sm:p-8">
              {activeSection === 'identitas' ? (
                <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
                  <Field label="Nama lengkap" error={errors.fullName?.message}>
                    <Input
                      disabled={pending}
                      className={fieldClass}
                      {...register('fullName', { required: 'Nama lengkap wajib diisi.' })}
                    />
                  </Field>
                  <Field label="Nama panggilan">
                    <Input disabled={pending} className={fieldClass} {...register('preferredName')} />
                  </Field>
                  <Field label="Email akun" hint="Email tidak dapat diubah di halaman ini.">
                    <Input value={email} disabled className={cn(fieldClass, 'bg-[var(--hafta-50)] text-muted-foreground')} />
                  </Field>
                  <Field label="Nomor rekam medis" hint="Dibuat otomatis oleh sistem.">
                    <Input
                      value={initialValues.medicalRecordNumber ?? ''}
                      disabled
                      placeholder="Belum tersedia"
                      className={cn(fieldClass, 'bg-[var(--hafta-50)] font-mono text-muted-foreground')}
                    />
                  </Field>
                  <Field label="Jenis kelamin">
                    <Controller
                      control={control}
                      name="gender"
                      render={({ field }) => (
                        <AppSelect
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          disabled={pending}
                          placeholder="Pilih jenis kelamin"
                          aria-label="Jenis kelamin"
                          options={[
                            { value: 'MALE', label: 'Laki-laki' },
                            { value: 'FEMALE', label: 'Perempuan' },
                            { value: 'OTHER', label: 'Lainnya' },
                          ]}
                        />
                      )}
                    />
                  </Field>
                  <Field label="Tanggal lahir">
                    <Controller
                      control={control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <DatePicker
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          disabled={pending}
                          className={fieldClass}
                        />
                      )}
                    />
                  </Field>
                  <Field label="Usia" hint="Dihitung otomatis dari tanggal lahir.">
                    <Input value={calculateAge(dateOfBirth)} disabled className={cn(fieldClass, 'bg-[var(--hafta-50)] text-muted-foreground')} />
                  </Field>
                  <Field label="Pekerjaan">
                    <Input disabled={pending} className={fieldClass} {...register('occupation')} />
                  </Field>
                  <Field label="Nomor telepon" className="sm:col-span-2">
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="tel"
                        inputMode="numeric"
                        maxLength={13}
                        disabled={pending}
                        className={cn(fieldClass, 'pl-9')}
                        placeholder="08xxxxxxxxxx"
                        {...register('phone')}
                        onChange={(event) => {
                          const digits = event.target.value.replace(/\D/g, '').slice(0, 13);
                          setValue('phone', digits, { shouldDirty: true });
                        }}
                      />
                    </div>
                  </Field>
                </div>
              ) : null}

              {activeSection === 'alamat' ? (
                <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
                  <Field label="Provinsi">
                    <Controller
                      control={control}
                      name="addressProvince"
                      render={({ field }) => {
                        const selectedProvince =
                          provinces.find((province) => province.name === field.value)?.id ??
                          selectedProvinceId;
                        return (
                          <AppSelect
                            value={selectedProvince}
                            disabled={pending || loadingProvinces}
                            placeholder={loadingProvinces ? 'Memuat provinsi...' : 'Pilih provinsi'}
                            aria-label="Provinsi"
                            options={provinces.map((province) => ({
                              value: province.id,
                              label: province.name,
                            }))}
                            onChange={(nextValue) => {
                              const province = provinces.find((item) => item.id === nextValue);
                              setSelectedProvinceId(nextValue);
                              field.onChange(province?.name ?? '');
                              setValue('addressCity', '', { shouldDirty: true });
                            }}
                          />
                        );
                      }}
                    />
                  </Field>
                  <Field label="Kabupaten / Kota">
                    <Controller
                      control={control}
                      name="addressCity"
                      render={({ field }) => (
                        <AppSelect
                          value={field.value ?? ''}
                          disabled={pending || !regencies.length || loadingRegencies}
                          placeholder={
                            loadingRegencies
                              ? 'Memuat kabupaten/kota...'
                              : !regencies.length
                                ? 'Pilih provinsi terlebih dahulu'
                                : 'Pilih kabupaten / kota'
                          }
                          aria-label="Kabupaten / Kota"
                          options={regencies.map((regency) => ({
                            value: regency.name,
                            label: regency.name,
                          }))}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </Field>
                  <Field
                    label="Alamat lengkap"
                    hint="Sertakan nama jalan, nomor, RT/RW, kelurahan, dan kecamatan."
                    className="sm:col-span-2"
                  >
                    <Textarea
                      disabled={pending}
                      className="min-h-28 resize-none rounded-xl bg-card px-3 py-2.5 leading-relaxed disabled:bg-[var(--hafta-50)] disabled:text-muted-foreground"
                      placeholder="Jl. Nama Jalan No. RT/RW, Kelurahan, Kecamatan"
                      {...register('addressLine')}
                    />
                  </Field>
                </div>
              ) : null}

              {activeSection === 'darurat' ? (
                <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
                  <Field label="Nama kontak">
                    <Input
                      disabled={pending}
                      className={fieldClass}
                      placeholder="Nama lengkap"
                      {...register('emergencyContactName')}
                    />
                  </Field>
                  <Field
                    label="Hubungan"
                    hint={
                      values.emergencyContactRelationshipChoice === OTHER_RELATIONSHIP_VALUE
                        ? 'Isi hubungan secara spesifik, atau kosongkan untuk mengosongkan.'
                        : undefined
                    }
                  >
                    <Controller
                      control={control}
                      name="emergencyContactRelationshipChoice"
                      render={({ field }) => (
                        <AppSelect
                          id="emergencyContactRelationshipChoice"
                          value={field.value}
                          onChange={field.onChange}
                          disabled={pending}
                          placeholder="Pilih hubungan"
                          aria-label="Hubungan kontak darurat"
                          triggerClassName={cn(fieldClass)}
                          options={EMERGENCY_CONTACT_RELATIONSHIP_OPTIONS.map((option) => ({
                            value: option,
                            label: option,
                          }))}
                        />
                      )}
                    />
                    {values.emergencyContactRelationshipChoice === OTHER_RELATIONSHIP_VALUE ? (
                      <Controller
                        control={control}
                        name="emergencyContactRelationshipOther"
                        render={({ field }) => (
                          <Input
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            disabled={pending}
                            className={cn(fieldClass)}
                            placeholder="Tulis hubungan secara spesifik"
                            aria-label="Hubungan lainnya"
                          />
                        )}
                      />
                    ) : null}
                  </Field>
                  <Field label="Nomor telepon kontak" className="sm:col-span-2">
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="tel"
                        inputMode="numeric"
                        maxLength={13}
                        disabled={pending}
                        className={cn(fieldClass, 'pl-9')}
                        placeholder="08xxxxxxxxxx"
                        {...register('emergencyContactPhone')}
                        onChange={(event) => {
                          const digits = event.target.value.replace(/\D/g, '').slice(0, 13);
                          setValue('emergencyContactPhone', digits, { shouldDirty: true });
                        }}
                      />
                    </div>
                  </Field>
                </div>
              ) : null}
            </div>

            <footer className="flex flex-col-reverse gap-3 border-t border-border bg-[var(--hafta-surface-soft)] px-4 sm:px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <p className="text-[11px] text-muted-foreground">
                {isDirty ? 'Ada perubahan yang belum disimpan.' : 'Data profil Anda tersimpan dengan aman.'}
              </p>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending || !isDirty}
                  onClick={resetForm}
                  className="h-10 w-full whitespace-nowrap rounded-full border-border px-4 text-xs font-semibold sm:h-11 sm:w-auto sm:px-5"
                >
                  Reset
                </Button>
                <Button
                  type="submit"
                  disabled={pending || !isDirty}
                  className="h-10 w-full gap-2 whitespace-nowrap rounded-full bg-[var(--hafta-300)] px-4 text-xs font-bold text-foreground hover:bg-[var(--hafta-400)] sm:h-11 sm:w-auto sm:px-5"
                >
                  {pending ? <CalendarDays className="h-4 w-4 animate-pulse" /> : <Save className="h-4 w-4" />}
                  {pending ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </div>
            </footer>
          </form>
        )}
      </section>

      <ImageCropModal
        isOpen={Boolean(cropSource)}
        imageSrc={cropSource}
        title="Atur Foto Profil"
        description="Geser foto untuk mengatur posisi, lalu perbesar atau perkecil. Hasil crop berbentuk persegi dan ditampilkan sebagai avatar bulat."
        onCancel={() => setCropSource(null)}
        onConfirm={(cropped) => {
          setAvatarPreview(cropped);
          setValue('avatarKey', cropped, { shouldDirty: true });
          setCropSource(null);
          toast.success('Foto siap disimpan. Klik Simpan Perubahan.');
        }}
      />
    </div>
  );
}
