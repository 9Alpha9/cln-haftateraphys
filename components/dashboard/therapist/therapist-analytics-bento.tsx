'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  CalendarCheck2,
  Activity,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardStats } from '@/server/queries/dashboard-stats';
import { cn } from '@/lib/utils';

type RangeOption = '7d' | '14d' | '30d';

export function TherapistAnalyticsBento({
  stats,
  isTherapist = true,
  panel = 'all',
}: {
  stats: DashboardStats;
  isTherapist?: boolean;
  panel?: 'all' | 'trend' | 'status';
}) {
  const [range, setRange] = useState<RangeOption>('14d');

  // Trend data slice according to range
  const fullTrend = stats.appointmentsTrend;
  const trendData = range === '7d' ? fullTrend.slice(-7) : fullTrend;

  // Status mapping
  const statusColors: Record<string, string> = {
    INTAKE: 'var(--hafta-org-950, #181700)',
    ACTIVE: 'var(--hafta-org-200, #e3db00)',
    COMPLETED: 'var(--hafta-ink)',
    ON_HOLD: 'var(--hafta-org-400, #e7660f)',
    SCHEDULED: 'var(--hafta-org-200, #e3db00)',
    IN_PROGRESS: 'var(--hafta-grn-500, #21891a)',
    CANCELLED: 'var(--hafta-red-500, #cb2b2b)',
  };

  const patientPieData = stats.patientsByStatus.map((p) => ({
    name:
      p.status === 'INTAKE'
        ? 'Baru / Intake'
        : p.status === 'ACTIVE'
          ? 'Dalam Terapi'
          : p.status === 'COMPLETED'
            ? 'Selesai'
            : p.status === 'ON_HOLD'
              ? 'Ditunda'
              : p.status === 'REFERRED'
                ? 'Dirujuk'
                : p.status === 'ARCHIVED'
                  ? 'Diarsipkan'
                  : p.status,
    value: p.count,
    color: statusColors[p.status] ?? '#A8A29E',
  }));

  const totalPatients = Math.max(1, patientPieData.reduce((a, b) => a + b.value, 0));

  const appointmentStatusLabels: Record<string, string> = {
    SCHEDULED: 'Terjadwal',
    IN_PROGRESS: 'Berjalan',
    COMPLETED: 'Selesai',
    CANCELLED: 'Dibatalkan',
    NO_SHOW: 'Tidak hadir',
    RESCHEDULED: 'Dijadwalkan ulang',
  };

  const apptBarData = stats.appointmentsByStatus.map((a) => ({
    name: appointmentStatusLabels[a.status] ?? a.status,
    value: a.count,
    color: statusColors[a.status] ?? '#A8A29E',
  }));

  return (
    <div className={cn(panel === 'all' ? 'grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12 items-stretch' : 'w-full')}>
      {panel !== 'status' ? (
        <>
      {/* ── 1. GRAFIK UTAMA: TREN SESI & EVALUASI KLINIS (7 KOLOM) ── */}
      <div className={cn("rounded-3xl border border-border bg-card p-4 sm:p-5 flex flex-col justify-between", panel === 'all' && "lg:col-span-7")}>
        {/* Header Baris Atas */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--hafta-org-100)] text-foreground">
              <TrendingUp className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                {isTherapist ? 'Tren Sesi & Rekam Medis' : 'Tren Aktivitas Operasional'}
              </h3>
              <p className="text-xs text-muted-foreground">
                Aktivitas pendampingan terapi dan pencatatan perkembangan
              </p>
            </div>
          </div>

          {/* Time-Range Switcher */}
          <div className="flex items-center gap-1 rounded-full bg-muted/90 p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setRange('7d')}
              className={cn(
                'rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-all cursor-pointer',
                range === '7d' ? 'bg-[var(--hafta-900)] text-white' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              7 Hari
            </button>
            <button
              type="button"
              onClick={() => setRange('14d')}
              className={cn(
                'rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-all cursor-pointer',
                range === '14d' ? 'bg-[var(--hafta-900)] text-white' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              14 Hari
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 pt-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--hafta-org-200)]" />
            <span className="font-semibold text-muted-foreground">Janji Temu</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--hafta-900)]" />
            <span className="font-semibold text-muted-foreground">Evaluasi Rekam Medis</span>
          </div>
        </div>

        {/* Chart View */}
        <div className="mt-3 flex-1 min-h-[200px]">
          {trendData.length === 0 ? (
            <div className="flex h-full min-h-[200px] items-center justify-center text-xs text-muted-foreground">
              Belum ada riwayat aktivitas pada rentang ini.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendApptGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e3db00" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#e3db00" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#78716c' }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: '#78716c' }} width={24} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    backgroundColor: '#fff',
                    border: '1px solid var(--hafta-line)',
                    boxShadow: '0 8px 24px rgba(24,23,0,0.08)',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: 'var(--hafta-ink)', fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#ff971b"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#ff971b', strokeWidth: 1, stroke: 'var(--hafta-ink)' }}
                  fill="url(#trendApptGrad)"
                  name="Janji Temu"
                />
                <Area
                  type="monotone"
                  dataKey="progressCount"
                  stroke="var(--hafta-ink)"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: 'var(--hafta-ink)', strokeWidth: 0 }}
                  fill="none"
                  name="Evaluasi RM"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

        </>
      ) : null}

      {panel !== 'trend' ? (
        <>
      {/* ── 2. STATUS PASIEN & DISTRIBUSI SESI (5 KOLOM BENTO) ── */}
      <div className={cn("rounded-3xl border border-border bg-card p-4 sm:p-5 flex flex-col justify-between", panel === 'all' && "lg:col-span-5")}>
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--hafta-org-100)] text-foreground">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">Status Pasien &amp; Sesi</h3>
              <p className="text-xs text-muted-foreground">Komposisi penanganan pasien terapis</p>
            </div>
          </div>
        </div>

        {/* Donut Chart & Distribution Bar */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 flex-1">
          {/* Donut Chart */}
          <div className="relative h-28 w-28 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  cursor={false}
                  wrapperStyle={{ zIndex: 30, pointerEvents: 'none' }}
                  contentStyle={{
                    borderRadius: '16px',
                    backgroundColor: '#fff',
                    border: '1px solid var(--hafta-line)',
                    boxShadow: '0 8px 24px rgba(24,23,0,0.08)',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: 'var(--hafta-ink)', fontWeight: 600 }}
                  formatter={(value, name) => [
                    `${value} pasien (${Math.round((Number(value) / totalPatients) * 100)}%)`,
                    name,
                  ]}
                />
                <Pie
                  data={patientPieData.length > 0 ? patientPieData : [{ name: 'Belum Ada', value: 1, color: 'var(--hafta-line)' }]}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={36}
                  outerRadius={54}
                  paddingAngle={patientPieData.length > 1 ? 4 : 0}
                  strokeWidth={0}
                  startAngle={90}
                  endAngle={-270}
                >
                  {(patientPieData.length > 0 ? patientPieData : [{ name: 'Belum Ada', value: 1, color: 'var(--hafta-line)' }]).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center">
              <span className="font-mono text-xl font-extrabold text-foreground leading-none">
                {patientPieData.reduce((a, b) => a + b.value, 0)}
              </span>
              <span className="text-[9px] font-bold text-muted-foreground mt-0.5">Pasien</span>
            </div>
          </div>

          {/* Legenda Pasien */}
          <div className="w-full sm:flex-1 space-y-1.5">
            {patientPieData.length === 0 ? (
              <p className="text-xs text-muted-foreground">Belum ada pasien terhubung.</p>
            ) : (
              patientPieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground font-medium truncate">{item.name}</span>
                  </div>
                  <span className="font-mono font-bold text-foreground">
                    {item.value}{' '}
                    <span className="font-normal text-muted-foreground text-[10px]">
                      ({Math.round((item.value / totalPatients) * 100)}%)
                    </span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Mini Distribution Bar for Appointments */}
        <div className="mt-5 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-foreground">Distribusi Status Sesi</span>
            <span className="text-[11px] text-muted-foreground font-mono">
              {apptBarData.reduce((a, b) => a + b.value, 0)} Total Sesi
            </span>
          </div>

          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted gap-0.5">
            {apptBarData.map((b) => (
              <div
                key={b.name}
                title={`${b.name}: ${b.value}`}
                className="h-full transition-all"
                style={{
                  width: `${Math.max(8, (b.value / Math.max(1, apptBarData.reduce((a, x) => a + x.value, 0))) * 100)}%`,
                  backgroundColor: b.color,
                }}
              />
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            {apptBarData.map((b) => (
              <div key={b.name} className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: b.color }} />
                <span>
                  {b.name} ({b.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
        </>
      ) : null}

    </div>
  );
}
