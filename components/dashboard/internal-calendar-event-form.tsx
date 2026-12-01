'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppSelect } from '@/components/ui/app-select';
import { DatePicker } from '@/components/ui/date-picker';
import { createInternalCalendarEvent } from '@/server/actions/internal-calendar-events';

export function InternalCalendarEventForm() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const router = useRouter();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        await createInternalCalendarEvent({
          title: String(data.get('title') ?? ''),
          description: String(data.get('description') ?? ''),
          eventType: String(data.get('eventType') ?? 'INTERNAL_EVENT') as
            'CLINIC_CLOSURE' | 'TRAINING' | 'INTERNAL_EVENT' | 'IMPORTANT_NOTICE',
          scheduledDate: String(data.get('scheduledDate') ?? ''),
          startTime: String(data.get('startTime') ?? ''),
          endTime: String(data.get('endTime') ?? ''),
          patientVisible: data.get('patientVisible') === 'on',
        });
        router.push('/dashboard');
        router.refresh();
      } catch {
        setError('Event tidak dapat disimpan. Periksa seluruh isian.');
      }
    });
  }
  return (
    <form onSubmit={submit} className="space-y-4 sm:space-y-5">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Judul event</Label>
          <Input id="title" name="title" required disabled={pending} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="eventType">Tipe</Label>
          <AppSelect
            id="eventType"
            name="eventType"
            defaultValue="INTERNAL_EVENT"
            disabled={pending}
            options={[
              { value: 'CLINIC_CLOSURE', label: 'Libur Klinik' },
              { value: 'TRAINING', label: 'Pelatihan' },
              { value: 'INTERNAL_EVENT', label: 'Kegiatan Internal' },
              { value: 'IMPORTANT_NOTICE', label: 'Pengumuman Penting' },
            ]}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="scheduledDate">Tanggal</Label>
          <input type="hidden" name="scheduledDate" value={scheduledDate} required />
          <DatePicker
            id="scheduledDate"
            value={scheduledDate}
            onChange={setScheduledDate}
            disabled={pending}
            disablePast
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="startTime">Mulai</Label>
            <AppSelect
              id="startTime"
              name="startTime"
              disabled={pending}
              placeholder="Pilih jam"
              options={Array.from({ length: 24 }).flatMap((_, h) =>
                [0, 30].map((m) => {
                  const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                  return { value, label: value };
                }),
              )}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="endTime">Selesai</Label>
            <AppSelect
              id="endTime"
              name="endTime"
              disabled={pending}
              placeholder="Pilih jam"
              options={Array.from({ length: 24 }).flatMap((_, h) =>
                [0, 30].map((m) => {
                  const value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                  return { value, label: value };
                }),
              )}
            />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <textarea
          id="description"
          name="description"
          placeholder="Contoh: lokasi, peserta, atau catatan untuk tim (opsional)"
          disabled={pending}
          className="flex min-h-28 w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm leading-relaxed focus-visible:border-[var(--hafta-950)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--hafta-300)]/35"
        />
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-[var(--hafta-org-200)] bg-[var(--hafta-org-50)]/40 p-3.5 text-sm sm:p-4">
        <input id="patientVisible" type="checkbox" name="patientVisible" className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)] cursor-pointer" disabled={pending} />
        <span className="select-none">Tampilkan event ini kepada pasien di kalender mereka.</span>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending} className="font-bold text-foreground hover:bg-[var(--hafta-org-200)]">
          {pending ? 'Menyimpan...' : 'Simpan Event'}
        </Button>
      </div>
    </form>
  );
}
