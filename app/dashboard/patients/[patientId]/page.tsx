import { Container } from '@/components/container';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TherapyScheduleForm } from '@/components/patient/therapy-schedule-form';
import Link from 'next/link';
import { User, ClipboardList, FileText, Activity, CalendarDays } from 'lucide-react';
import { notFound } from 'next/navigation';
import { PERMISSIONS, requirePatientAccess, ForbiddenError } from '@/lib/permissions';
import { getPatientTherapist } from '@/server/queries/patients';

export default async function PatientDetailPage({ params }: { params: Promise<{ patientId: string }> }) {
  const { patientId } = await params;
  let patient;
  try {
    patient = await requirePatientAccess(patientId, PERMISSIONS.PATIENT_READ);
  } catch (error) {
    if (error instanceof ForbiddenError) notFound();
    throw error;
  }
  const therapist = await getPatientTherapist(patient.id);

  return (
    <div className="space-y-4 sm:space-y-5">
        <DashboardPageHeader
          title="Detail Pasien"
          description={`ID pasien: ${patient.id}`}
          breadcrumbs={[
            { label: 'Dashboard', href: '/dashboard' },
            { label: 'Pasien', href: '/dashboard/patients' },
            { label: 'Detail Pasien' },
          ]}
          icon={<User className="h-7 w-7 text-white" />}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative overflow-hidden rounded-3xl border border-stone-200/70 bg-white p-4 -[0_8px_30px_rgba(24,23,0,0.05)] sm:p-5 opacity-70">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground">Profil</span>
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Detail profil pasien di bawah</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Terbuka di bawah</span>
            </div>
          </div>

          <Link
            href={`/dashboard/patients/${patient.id}/intake`}
            className="group relative overflow-hidden rounded-3xl border border-stone-200/70 bg-white p-4 -[0_8px_30px_rgba(24,23,0,0.05)] sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:-[0_12px_40px_rgba(24,23,0,0.09)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground group-hover:text-[var(--hafta-ink)] transition-colors">Intake</span>
              <ClipboardList className="h-5 w-5 text-muted-foreground group-hover:text-[var(--hafta-ink)] transition-colors" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Form awal dan keluhan pasien</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--hafta-ink)] group-hover:underline">Buka Intake &rarr;</span>
            </div>
          </Link>

          <Link
            href={`/dashboard/progress?q=${encodeURIComponent(patient.medicalRecordNumber || patient.fullName)}`}
            className="group relative overflow-hidden rounded-3xl border border-stone-200/70 bg-white p-4 -[0_8px_30px_rgba(24,23,0,0.05)] sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:-[0_12px_40px_rgba(24,23,0,0.09)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground group-hover:text-[var(--hafta-ink)] transition-colors">Rekam Medis SOAP</span>
              <FileText className="h-5 w-5 text-muted-foreground group-hover:text-[var(--hafta-ink)] transition-colors" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Evaluasi klinis lengkap</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--hafta-ink)] group-hover:underline">Buka Rekam Medis &rarr;</span>
            </div>
          </Link>

          <Link
            href={`/dashboard/appointments?q=${encodeURIComponent(patient.fullName)}`}
            className="group relative overflow-hidden rounded-3xl border border-stone-200/70 bg-white p-4 -[0_8px_30px_rgba(24,23,0,0.05)] sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:-[0_12px_40px_rgba(24,23,0,0.09)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground group-hover:text-[var(--hafta-ink)] transition-colors">Riwayat Sesi</span>
              <Activity className="h-5 w-5 text-muted-foreground group-hover:text-[var(--hafta-ink)] transition-colors" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Riwayat sesi terapi</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--hafta-ink)] group-hover:underline">Buka Riwayat &rarr;</span>
            </div>
          </Link>
        </div>

        <Card className="rounded-3xl border border-stone-200/70 ring-0 -[0_8px_30px_rgba(24,23,0,0.05)]">
          <CardHeader>
            <CardTitle>Informasi Pasien</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-foreground">Nama Lengkap</label>
                <p className="mt-1 text-sm text-muted-foreground">{patient.fullName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Status Kasus</label>
                <span className="mt-1 inline-flex rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-[#92400e]">
                  {patient.caseStatus}
                </span>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Tanggal Lahir</label>
                <p className="mt-1 text-sm text-muted-foreground">
                  {patient.dateOfBirth
                    ? patient.dateOfBirth.toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : '-'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Pekerjaan</label>
                <p className="mt-1 text-sm text-muted-foreground">{patient.occupation ?? '-'}</p>
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-foreground">Alamat</label>
                <p className="mt-1 text-sm text-muted-foreground">{patient.addressLine ?? '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Kontak Darurat</label>
                <p className="mt-1 text-sm text-muted-foreground">
                  {patient.emergencyContactName ?? '-'}
                  {patient.emergencyContactRelationship ? ` (${patient.emergencyContactRelationship})` : ''}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Kontak Darurat Telepon</label>
                <p className="mt-1 text-sm text-muted-foreground">{patient.emergencyContactPhone ?? '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Therapist</label>
                <p className="mt-1 text-sm text-muted-foreground">{therapist ?? '(Belum ditugaskan)'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Terdaftar</label>
                <p className="mt-1 text-sm text-muted-foreground">
                  {patient.createdAt.toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-stone-200/70 ring-0 -[0_8px_30px_rgba(24,23,0,0.05)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-muted-foreground" />
              Jadwal Terapi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TherapyScheduleForm
              patientId={patient.id}
              initialValues={{
                nextTherapyAt: patient.nextTherapyAt,
                therapyFrequencyText: patient.therapyFrequencyText,
                therapyGoal: patient.therapyGoal,
                therapistNote: patient.therapistNote,
              }}
            />
          </CardContent>
        </Card>
      </div>
  );
}
