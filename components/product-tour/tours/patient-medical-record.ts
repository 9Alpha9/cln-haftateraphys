import type { ProductTourDefinition } from '../product-tour.types';

export const patientMedicalRecordTour: ProductTourDefinition = {
  id: 'patient-medical-record',
  title: 'Panduan Rekam Medis',
  roles: ['USER'],
  match: (pathname) => pathname === '/dashboard/progress',
  readyTargets: ['[data-tour="medical-record-tabs"]'],
  steps: [
    {
      id: 'tabs',
      title: 'Bagian rekam medis',
      description:
        'Pindah antar bagian Ringkasan, Kunjungan, Diagnosis, Tindakan, dan Dokumen melalui navigasi ini.',
      target: '[data-tour="medical-record-tabs"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'empty-record',
      title: 'Rekam medis belum tersedia',
      description:
        'Jika belum ada evaluasi, ringkasan rekam medis akan tampil di sini setelah fisioterapis menyelesaikan dan membagikan catatan sesi.',
      target: '[data-tour="medical-record-empty"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'identity',
      title: 'Identitas pasien',
      description:
        'Kartu ini menampilkan identitas dasar dan fisioterapis yang menangani Anda.',
      target: '[data-tour="patient-identity"]',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'clinical-metrics',
      title: 'Nyeri dan rentang gerak',
      description:
        'Nilai nyeri dan rentang gerak berasal dari evaluasi sesi terapi. Gunakan sebagai gambaran perkembangan, bukan diagnosis mandiri.',
      target: '[data-tour="clinical-metrics"]',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'atlas',
      title: 'Atlas anatomi',
      description:
        'Atlas menampilkan area tubuh yang tercatat pada diagnosis sesi terpilih. Anda dapat memperbesar dan menggeser tampilan.',
      target: '[data-tour="anatomy-atlas"]',
      side: 'left',
      align: 'center',
    },
    {
      id: 'atlas-system',
      title: 'Pilih sistem anatomi',
      description:
        'Gunakan tombol ini untuk mengganti tampilan otot, tulang, saraf, atau sendi.',
      target: '[data-tour="anatomy-system-selector"]',
      side: 'right',
      align: 'center',
    },
    {
      id: 'atlas-controls',
      title: 'Kontrol atlas',
      description:
        'Gunakan kontrol ini untuk memperbesar, memperkecil, mengatur ulang tampilan, atau membuka layar penuh.',
      target: '[data-tour="anatomy-controls"]',
      side: 'left',
      align: 'end',
    },
    {
      id: 'schedule',
      title: 'Lihat jadwal',
      description:
        'Tombol ini membuka rincian jadwal terapi tanpa meninggalkan halaman rekam medis.',
      target: '[data-tour="schedule-button"]',
      side: 'bottom',
      align: 'end',
    },
    {
      id: 'diagnosis',
      title: 'Diagnosis terkini',
      description:
        'Ringkasan diagnosis dari evaluasi terbaru ditampilkan di bagian ini.',
      target: '[data-tour="diagnosis-terkini"]',
      side: 'top',
      align: 'start',
    },
    {
      id: 'complaints',
      title: 'Area keluhan',
      description:
        'Daftar ini menunjukkan area tubuh yang tercatat pada sesi terpilih. Ketuk area untuk menyorotnya di Atlas.',
      target: '[data-tour="area-keluhan"]',
      side: 'top',
      align: 'start',
    },
    {
      id: 'recovery',
      title: 'Perjalanan pemulihan',
      description:
        'Pantau grafik, kalender, dan perkembangan antar sesi. Perluas bagian ini untuk melihat detail yang lebih lengkap.',
      target: '[data-tour="recovery-progress"]',
      side: 'top',
      align: 'start',
    },
  ],
};
