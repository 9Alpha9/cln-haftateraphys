import type { ProductTourDefinition } from '../product-tour.types';

export const patientMedicalRecordTour: ProductTourDefinition = {
  id: 'patient-medical-record',
  title: 'Panduan Catatan Terapi',
  roles: ['USER'],
  match: (pathname) => pathname === '/dashboard/progress',
  readyTargets: ['[data-tour="medical-record-tabs"]'],
  steps: [
    {
      id: 'tabs',
      title: 'Bagian catatan terapi',
      description:
        'Pindah antar bagian Ringkasan, Kunjungan, Diagnosis, Tindakan, dan Dokumen lewat menu ini.',
      target: '[data-tour="medical-record-tabs"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'empty-record',
      title: 'Catatan terapi belum tersedia',
      description:
        'Kalau belum ada hasil pemeriksaan, ringkasan catatan terapi akan muncul di sini setelah fisioterapis menyelesaikan dan membagikan catatan sesi.',
      target: '[data-tour="medical-record-empty"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'identity',
      title: 'Data pasien',
      description: 'Kartu ini berisi data dasar Anda dan nama fisioterapis yang menangani.',
      target: '[data-tour="patient-identity"]',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'clinical-metrics',
      title: 'Nyeri dan rentang gerak',
      description:
        'Nilai nyeri dan rentang gerak diambil dari pemeriksaan tiap sesi. Angka ini hanya gambaran perkembangan, bukan pengganti pemeriksaan langsung oleh fisioterapis.',
      target: '[data-tour="clinical-metrics"]',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'atlas',
      title: 'Gambar anatomi tubuh',
      description:
        'Gambar ini menunjukkan bagian tubuh yang tercatat pada hasil pemeriksaan sesi yang dipilih. Anda bisa memperbesar dan menggeser gambar.',
      target: '[data-tour="anatomy-atlas"]',
      side: 'left',
      align: 'center',
    },
    {
      id: 'atlas-system',
      title: 'Pilih jenis gambar',
      description:
        'Gunakan tombol ini untuk mengganti gambar otot, tulang, saraf, atau sendi.',
      target: '[data-tour="anatomy-system-selector"]',
      side: 'right',
      align: 'center',
    },
    {
      id: 'atlas-controls',
      title: 'Tombol gambar tubuh',
      description:
        'Pakai tombol ini untuk memperbesar, memperkecil, mengembalikan tampilan, atau membuka layar penuh.',
      target: '[data-tour="anatomy-controls"]',
      side: 'left',
      align: 'end',
    },
    {
      id: 'schedule',
      title: 'Lihat jadwal',
      description:
        'Tombol ini membuka rincian jadwal terapi tanpa pindah ke halaman lain.',
      target: '[data-tour="schedule-button"]',
      side: 'bottom',
      align: 'end',
    },
    {
      id: 'diagnosis',
      title: 'Hasil pemeriksaan terbaru',
      description: 'Ringkasan hasil pemeriksaan terbaru ada di bagian ini.',
      target: '[data-tour="diagnosis-terkini"]',
      side: 'top',
      align: 'start',
    },
    {
      id: 'complaints',
      title: 'Area keluhan',
      description:
        'Daftar ini menunjukkan bagian tubuh yang tercatat pada sesi yang dipilih. Ketuk salah satu untuk melihatnya di gambar anatomi.',
      target: '[data-tour="area-keluhan"]',
      side: 'top',
      align: 'start',
    },
    {
      id: 'recovery',
      title: 'Perjalanan pemulihan',
      description:
        'Pantau grafik, kalender, dan perkembangan antar sesi. Buka bagian ini untuk melihat rincian yang lebih lengkap.',
      target: '[data-tour="recovery-progress"]',
      side: 'top',
      align: 'start',
    },
  ],
};
