'use client';

import { useState } from 'react';
import { CalendarDays, History, Printer } from 'lucide-react';
import { AppointmentPrintDialog } from '@/components/pdf/appointment-print-dialog';
import { PaginationBar } from '@/components/ui/pagination-bar';
import type { PatientPortalAppointment } from '@/server/queries/patient-portal';

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: 'Terjadwal',
  CONFIRMED: 'Terkonfirmasi',
  IN_PROGRESS: 'Sedang berjalan',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
  RESCHEDULED: 'Dijadwalkan ulang',
  NO_SHOW: 'Tidak hadir',
};

const STATUS_STYLES: Record<string, string> = {
  SCHEDULED: 'border-[var(--hafta-org-200)] bg-[var(--hafta-org-50)] text-foreground',
  CONFIRMED: 'border-[var(--hafta-grn-200)] bg-[var(--hafta-grn-50)] text-[var(--hafta-grn-700)]',
  IN_PROGRESS: 'border-hafta-ble-200 bg-hafta-ble-50 text-hafta-ble-700',
  COMPLETED: 'border-border bg-muted text-muted-foreground',
  CANCELLED: 'border-red-200 bg-red-50 text-red-700',
  RESCHEDULED: 'border-amber-200 bg-amber-50 text-amber-800',
  NO_SHOW: 'border-red-200 bg-red-100 text-red-800',
};

function toDateKey(value: Date | string) {
  if (typeof value === 'string') return value.slice(0, 10);
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(
    value.getDate(),
  ).padStart(2, '0')}`;
}

function formatDate(value: Date | string) {
  const date = typeof value === 'string' ? new Date(`${value.slice(0, 10)}T00:00:00`) : value;
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Tanggal ringkas untuk mobile agar tetap sebaris dengan jam + status. */
function formatCompactDate(value: Date | string) {
  const date = typeof value === 'string' ? new Date(`${value.slice(0, 10)}T00:00:00`) : value;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function SessionRow({ appointment }: { appointment: PatientPortalAppointment }) {
  const canPrint = appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED';
  const [printOpen, setPrintOpen] = useState(false);

  return (
    <li className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="text-sm font-bold text-foreground">
            <span className="sm:hidden">{formatCompactDate(appointment.scheduledDate)}</span>
            <span className="hidden sm:inline">{formatDate(appointment.scheduledDate)}</span>
          </p>
          <p className="text-xs text-muted-foreground">
            · {appointment.startTime.slice(0, 5)} WIB · {appointment.durationMinutes} menit
          </p>
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {appointment.therapistName ?? 'Fisioterapis Hafta'}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-2">
        <span
          className={`inline-flex h-8 items-center rounded-full border px-3 text-[11px] font-semibold ${
            STATUS_STYLES[appointment.status] ?? 'border-border bg-muted text-muted-foreground'
          }`}
        >
          {STATUS_LABELS[appointment.status] ?? appointment.status}
        </span>
        {canPrint ? (
          <button
            type="button"
            onClick={() => setPrintOpen(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-[10px] font-semibold text-foreground transition-colors hover:bg-[var(--hafta-50)] sm:h-9 sm:px-3 sm:text-[11px]"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak
          </button>
        ) : null}
      </div>
      <AppointmentPrintDialog
        appointmentId={appointment.id}
        patientName={appointment.therapistName ?? 'Fisioterapis Hafta'}
        open={printOpen}
        onOpenChange={setPrintOpen}
      />
    </li>
  );
}

export function PatientSessionList({ appointments }: { appointments: PatientPortalAppointment[] }) {
  const todayKey = toDateKey(new Date());
  const [upcomingPage, setUpcomingPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  const upcoming = appointments
    .filter(
      (appointment) =>
        ['SCHEDULED', 'CONFIRMED'].includes(appointment.status) &&
        toDateKey(appointment.scheduledDate) >= todayKey,
    )
    .sort((a, b) =>
      `${toDateKey(a.scheduledDate)}${a.startTime}`.localeCompare(
        `${toDateKey(b.scheduledDate)}${b.startTime}`,
      ),
    );

  const history = appointments
    .filter(
      (appointment) =>
        !['SCHEDULED', 'CONFIRMED'].includes(appointment.status) ||
        toDateKey(appointment.scheduledDate) < todayKey,
    )
    .sort((a, b) =>
      `${toDateKey(b.scheduledDate)}${b.startTime}`.localeCompare(
        `${toDateKey(a.scheduledDate)}${a.startTime}`,
      ),
    );

  const upcomingPageCount = Math.max(1, Math.ceil(upcoming.length / pageSize));
  const historyPageCount = Math.max(1, Math.ceil(history.length / pageSize));
  const safeUpcomingPage = Math.min(upcomingPage, upcomingPageCount);
  const safeHistoryPage = Math.min(historyPage, historyPageCount);
  const visibleUpcoming = upcoming.slice(
    (safeUpcomingPage - 1) * pageSize,
    safeUpcomingPage * pageSize,
  );
  const visibleHistory = history.slice(
    (safeHistoryPage - 1) * pageSize,
    safeHistoryPage * pageSize,
  );

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-foreground">Daftar Sesi</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Ringkasan kronologis sesi terapi Anda, termasuk status dan fisioterapis yang menangani.
        </p>
      </div>

      <div className="rounded-3xl border border-border bg-card p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-foreground" />
            <h3 className="text-sm font-bold text-foreground">Sesi Mendatang</h3>
          </div>
          <span className="text-[11px] text-muted-foreground">{upcoming.length} sesi</span>
        </div>
        {visibleUpcoming.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-[var(--hafta-surface-soft)] px-4 py-4 sm:py-6 text-center text-xs text-muted-foreground">
            Belum ada sesi mendatang. Ajukan jadwal lewat kalender di atas.
          </p>
        ) : (
          <>
            <ul className="mt-2 divide-y divide-border">
              {visibleUpcoming.map((appointment) => (
                <SessionRow key={appointment.id} appointment={appointment} />
              ))}
            </ul>
            <PaginationBar
              page={safeUpcomingPage}
              pageCount={upcomingPageCount}
              pageSize={pageSize}
              pageSizeOptions={[4, 10, 25]}
              onPageChange={setUpcomingPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setUpcomingPage(1);
                setHistoryPage(1);
              }}
            />
          </>
        )}

      </div>

      <div className="rounded-3xl border border-border bg-card p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-foreground" />
            <h3 className="text-sm font-bold text-foreground">Riwayat Sesi</h3>
          </div>
          <span className="text-[11px] text-muted-foreground">{history.length} sesi</span>
        </div>
        {visibleHistory.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-[var(--hafta-surface-soft)] px-4 py-4 sm:py-6 text-center text-xs text-muted-foreground">
            Belum ada riwayat sesi terapi.
          </p>
        ) : (
          <>
            <ul className="mt-2 divide-y divide-border">
              {visibleHistory.map((appointment) => (
                <SessionRow key={appointment.id} appointment={appointment} />
              ))}
            </ul>
            <PaginationBar
              page={safeHistoryPage}
              pageCount={historyPageCount}
              pageSize={pageSize}
              pageSizeOptions={[4, 10, 25]}
              onPageChange={setHistoryPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setUpcomingPage(1);
                setHistoryPage(1);
              }}
            />
          </>
        )}
      </div>
    </section>
  );
}
