import { and, asc, desc, eq, gte, inArray, lt, lte } from 'drizzle-orm';
import { getDb } from '@/db';
import {
  appointmentRequests,
  appointments,
  patients,
  profiles,
  therapistSchedules,
  users,
} from '@/db/schema';
import { requireSession } from '@/lib/auth/require-session';
import { ForbiddenError } from '@/lib/permissions';
import { getIndonesianHolidays } from '@/server/queries/indonesian-holidays';
import { getAvailabilityRules } from '@/server/queries/therapist-schedules';
import { expireMissedAppointments } from '@/server/queries/appointments';
import { APPOINTMENT_REQUEST_TTL_MS } from '@/server/appointment-status';
import { notifyUser } from '@/server/notify';
import { createAuditLog } from '@/lib/audit';

const ACTIVE_APPOINTMENT_STATUSES = ['SCHEDULED', 'CONFIRMED'] as const;
const SLOT_MINUTES = 60;

export type PatientPortalAppointment = {
  id: string;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  type: string;
  status: string;
  therapistId: string;
  therapistName: string | null;
  administrativeNote: string | null;
};

export type PatientAppointmentRequestView = {
  id: string;
  requestedDate: string;
  startTime: string;
  durationMinutes: number;
  type: string;
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'CANCELLED' | 'EXPIRED';
  therapistName: string | null;
  patientNote: string | null;
  reviewNote: string | null;
  rescheduleAppointmentId: string | null;
  rescheduleFromDate: string | null;
  rescheduleFromTime: string | null;
  createdAt: Date;
};

export type AvailabilitySlot = {
  startTime: string;
  endTime: string;
  therapistId: string;
  therapistName: string;
  /** False when the slot is already booked or already passed today. */
  isAvailable: boolean;
};

export type AvailabilityDate = {
  date: string;
  slots: AvailabilitySlot[];
};

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function minutesSinceMidnight(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function generateMedicalRecordNumber() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `MR-${year}-${suffix}`;
}

export async function ensurePatientProfileForUser(userId: string) {
  const db = getDb();
  const [existing] = await db
    .select({ id: patients.id, fullName: patients.fullName, medicalRecordNumber: patients.medicalRecordNumber })
    .from(patients)
    .where(eq(patients.userId, userId))
    .limit(1);
  if (existing) return existing;

  const [user] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) throw new Error('Data pengguna tidak ditemukan.');

  const [created] = await db
    .insert(patients)
    .values({
      userId,
      fullName: user.name?.trim() || 'Pasien',
      caseStatus: 'ACTIVE',
      medicalRecordNumber: generateMedicalRecordNumber(),
    })
    .onConflictDoNothing({ target: patients.userId })
    .returning({
      id: patients.id,
      fullName: patients.fullName,
      medicalRecordNumber: patients.medicalRecordNumber,
    });
  if (created) return created;

  const [fallback] = await db
    .select({ id: patients.id, fullName: patients.fullName, medicalRecordNumber: patients.medicalRecordNumber })
    .from(patients)
    .where(eq(patients.userId, userId))
    .limit(1);
  if (!fallback) throw new Error('Profil pasien tidak dapat dibuat.');
  return fallback;
}

async function getOwnPatient() {
  const { session, role } = await requireSession({ redirectToLogin: true });
  if (role !== 'USER') throw new ForbiddenError();

  const [patient] = await getDb()
    .select({ id: patients.id, fullName: patients.fullName })
    .from(patients)
    .where(eq(patients.userId, session.user.id))
    .limit(1);

  return { patient, userId: session.user.id };
}

export async function getPatientPortalAppointments(): Promise<PatientPortalAppointment[]> {
  await expireMissedAppointments();
  const { patient } = await getOwnPatient();
  if (!patient) return [];

  return getDb()
    .select({
      id: appointments.id,
      scheduledDate: appointments.scheduledDate,
      startTime: appointments.startTime,
      durationMinutes: appointments.durationMinutes,
      type: appointments.type,
      status: appointments.status,
      therapistId: appointments.therapistId,
      therapistName: users.name,
      administrativeNote: appointments.administrativeNote,
    })
    .from(appointments)
    .innerJoin(users, eq(appointments.therapistId, users.id))
    .where(eq(appointments.patientId, patient.id))
    .orderBy(asc(appointments.scheduledDate), asc(appointments.startTime));
}

let lastRequestSweepAt = 0;

/**
 * Sweep pengajuan jadwal: PENDING yang belum di-ACC terapis selama 24 jam
 * otomatis ditandai EXPIRED. Dibatasi sekali per menit per proses; kegagalan
 * sweep tidak menghalangi pembacaan data.
 */
export async function expireStaleAppointmentRequests(): Promise<void> {
  const now = Date.now();
  if (now - lastRequestSweepAt < 60_000) return;
  lastRequestSweepAt = now;

  try {
    const db = getDb();
    const cutoff = new Date(now - APPOINTMENT_REQUEST_TTL_MS);
    const stale = await db
      .select({
        id: appointmentRequests.id,
        patientUserId: patients.userId,
        requestedDate: appointmentRequests.requestedDate,
        startTime: appointmentRequests.startTime,
        therapistName: users.name,
      })
      .from(appointmentRequests)
      .innerJoin(patients, eq(appointmentRequests.patientId, patients.id))
      .innerJoin(users, eq(appointmentRequests.therapistId, users.id))
      .where(and(eq(appointmentRequests.status, 'PENDING'), lt(appointmentRequests.createdAt, cutoff)));

    if (stale.length === 0) return;

    const expiredAt = new Date(now);
    await db
      .update(appointmentRequests)
      .set({
        status: 'EXPIRED',
        reviewNote: 'Pengajuan kedaluwarsa karena tidak dikonfirmasi dalam 24 jam.',
        reviewedAt: expiredAt,
        updatedAt: expiredAt,
      })
      .where(
        inArray(
          appointmentRequests.id,
          stale.map((row) => row.id),
        ),
      );

    await Promise.allSettled(
      stale
        .filter((row) => Boolean(row.patientUserId))
        .map((row) => {
          const dateLabel = new Date(`${row.requestedDate.slice(0, 10)}T00:00:00`).toLocaleDateString(
            'id-ID',
            { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
          );
          return notifyUser({
            userId: row.patientUserId as string,
            title: 'Pengajuan jadwal kedaluwarsa',
            message: `Pengajuan jadwal Anda pada ${dateLabel} pukul ${row.startTime.slice(0, 5)} WIB tidak dikonfirmasi dalam 24 jam sehingga otomatis dibatalkan. Silakan ajukan jadwal baru melalui portal pasien.`,
            actionUrl: '/dashboard/appointments',
          });
        }),
    );

    await createAuditLog({
      action: 'appointment.request.expire',
      targetType: 'appointment_request',
      meta: { count: stale.length, requestIds: stale.map((row) => row.id) },
    });
  } catch {
    // Sweep bersifat non-kritis; percobaan berikutnya dilakukan setelah jeda.
  }
}

export async function getPatientAppointmentRequests(): Promise<PatientAppointmentRequestView[]> {
  await expireStaleAppointmentRequests();
  const { patient } = await getOwnPatient();
  if (!patient) return [];

  return getDb()
    .select({
      id: appointmentRequests.id,
      requestedDate: appointmentRequests.requestedDate,
      startTime: appointmentRequests.startTime,
      durationMinutes: appointmentRequests.durationMinutes,
      type: appointmentRequests.type,
      status: appointmentRequests.status,
      therapistName: users.name,
      patientNote: appointmentRequests.patientNote,
      reviewNote: appointmentRequests.reviewNote,
      rescheduleAppointmentId: appointmentRequests.rescheduleAppointmentId,
      rescheduleFromDate: appointments.scheduledDate,
      rescheduleFromTime: appointments.startTime,
      createdAt: appointmentRequests.createdAt,
    })
    .from(appointmentRequests)
    .innerJoin(patients, eq(appointmentRequests.patientId, patients.id))
    .innerJoin(users, eq(appointmentRequests.therapistId, users.id))
    .leftJoin(appointments, eq(appointmentRequests.rescheduleAppointmentId, appointments.id))
    .where(eq(appointmentRequests.patientId, patient.id))
    .orderBy(desc(appointmentRequests.createdAt));
}

export async function getPatientBookingAvailability(days = 75): Promise<AvailabilityDate[]> {
  // Akun pasien yang baru mendaftar langsung dipastikan punya profil pasien
  // sehingga bisa memilih terapis, tanggal, dan jam tanpa error.
  const { patient, userId } = await getOwnPatient();
  if (!patient) await ensurePatientProfileForUser(userId);

  const db = getDb();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startKey = toDateKey(today);
  const end = new Date(today);
  end.setDate(end.getDate() + days);
  const endKey = toDateKey(end);

  const therapists = await db
    .selectDistinct({ id: users.id, name: users.name })
    .from(therapistSchedules)
    .innerJoin(users, eq(therapistSchedules.therapistId, users.id))
    .innerJoin(profiles, eq(profiles.userId, users.id))
    .where(and(eq(therapistSchedules.isActive, true), eq(profiles.accountType, 'THERAPIST')))
    .orderBy(asc(users.name));

  if (therapists.length === 0) return [];

  const therapistIds = therapists.map((therapist) => therapist.id);
  const [bookedRows, currentYearHolidays, nextYearHolidays, availabilityRules] = await Promise.all([
    db
      .select({
        therapistId: appointments.therapistId,
        scheduledDate: appointments.scheduledDate,
        startTime: appointments.startTime,
        durationMinutes: appointments.durationMinutes,
      })
      .from(appointments)
      .where(
        and(
          inArray(appointments.therapistId, therapistIds),
          inArray(appointments.status, [...ACTIVE_APPOINTMENT_STATUSES]),
          gte(appointments.scheduledDate, startKey),
          lte(appointments.scheduledDate, endKey),
        ),
      ),
    getIndonesianHolidays(today.getFullYear()).catch(() => []),
    getIndonesianHolidays(today.getFullYear() + 1).catch(() => []),
    getAvailabilityRules(therapistIds, startKey, endKey),
  ]);

  const holidayKeys = new Set(
    [...currentYearHolidays, ...nextYearHolidays].map((holiday) => holiday.date),
  );
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const bookedByDate = new Map<string, typeof bookedRows>();
  for (const booking of bookedRows) {
    const key = booking.scheduledDate.slice(0, 10);
    bookedByDate.set(key, [...(bookedByDate.get(key) ?? []), booking]);
  }

  const result: AvailabilityDate[] = [];
  for (let offset = 0; offset <= days; offset++) {
    const day = new Date(today);
    day.setDate(day.getDate() + offset);
    const key = toDateKey(day);
    if (holidayKeys.has(key)) continue;

    const bookedForDay = bookedByDate.get(key) ?? [];
    const slots: AvailabilitySlot[] = [];
    const seen = new Set<string>();

    for (const therapist of therapists) {
      const offDays = availabilityRules.timeOffByTherapist.get(therapist.id) ?? [];
      if (offDays.some((item) => item.startDate <= key && item.endDate >= key)) continue;

      const blocks = (availabilityRules.blocksByTherapist.get(therapist.id) ?? []).filter(
        (block) => block.dayOfWeek === day.getDay(),
      );

      for (const block of blocks) {
        for (
          let start = minutesSinceMidnight(block.startTime);
          start + SLOT_MINUTES <= minutesSinceMidnight(block.endTime);
          start += SLOT_MINUTES
        ) {
          const end = start + SLOT_MINUTES;
          const slotKey = `${therapist.id}-${start}`;
          if (seen.has(slotKey)) continue;

          const hasConflict = bookedForDay
            .filter((booking) => booking.therapistId === therapist.id)
            .some((booking) => {
              const bookingStart = minutesSinceMidnight(booking.startTime);
              const bookingEnd = bookingStart + booking.durationMinutes;
              return start < bookingEnd && end > bookingStart;
            });
          const isPast = key === startKey && start <= nowMinutes;

          seen.add(slotKey);
          slots.push({
            startTime: formatTime(start),
            endTime: formatTime(end),
            therapistId: therapist.id,
            therapistName: therapist.name || 'Fisioterapis Hafta',
            isAvailable: !hasConflict && !isPast,
          });
        }
      }
    }

    if (slots.length > 0) result.push({ date: key, slots });
  }

  return result;
}

export async function getPendingAppointmentRequests() {
  await expireStaleAppointmentRequests();
  const { session, role } = await requireSession({ redirectToLogin: true });
  if (role === 'USER') throw new ForbiddenError();
  const scope =
    role === 'THERAPIST' ? eq(appointmentRequests.therapistId, session.user.id) : undefined;

  return getDb()
    .select({
      id: appointmentRequests.id,
      requestedDate: appointmentRequests.requestedDate,
      startTime: appointmentRequests.startTime,
      durationMinutes: appointmentRequests.durationMinutes,
      type: appointmentRequests.type,
      patientNote: appointmentRequests.patientNote,
      patientName: patients.fullName,
      therapistName: users.name,
      createdAt: appointmentRequests.createdAt,
      rescheduleAppointmentId: appointmentRequests.rescheduleAppointmentId,
      rescheduleFromDate: appointments.scheduledDate,
      rescheduleFromTime: appointments.startTime,
    })
    .from(appointmentRequests)
    .innerJoin(patients, eq(appointmentRequests.patientId, patients.id))
    .innerJoin(users, eq(appointmentRequests.therapistId, users.id))
    .leftJoin(appointments, eq(appointmentRequests.rescheduleAppointmentId, appointments.id))
    .where(and(eq(appointmentRequests.status, 'PENDING'), scope))
    .orderBy(asc(appointmentRequests.requestedDate), asc(appointmentRequests.startTime));
}

export type PendingAppointmentRequest = Awaited<ReturnType<typeof getPendingAppointmentRequests>>[number];
