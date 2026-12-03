import type { ProductTourDefinition } from '../product-tour.types';

type PatientPageTourSeed = {
  id:
    | 'patient-appointments'
    | 'patient-exercises'
    | 'patient-documents'
    | 'patient-history'
    | 'patient-profile'
    | 'patient-sessions'
    | 'patient-notifications'
    | 'patient-consent'
    | 'patient-intake';
  path: string;
  title: string;
  detailTitle: string;
  intro: string;
  detail: string;
};

const PAGE_SEEDS: PatientPageTourSeed[] = [
  {
    id: 'patient-appointments',
    detailTitle: 'Jadwal dan sesi',
    path: '/dashboard/appointments',
    title: 'Halaman Jadwal',
    intro:
      'Di sini Anda pilih fisioterapis, tanggal, dan jam, lalu kirim pengajuan. Jadwal yang sudah ada juga tampil di halaman ini.',
    detail: 'Daftar jadwal dan sesi ada di bawah. Kalau masih kosong, formulir pengajuan tetap bisa dipakai.',
  },
  {
    id: 'patient-exercises',
    detailTitle: 'Daftar latihan',
    path: '/dashboard/exercises',
    title: 'Latihan Saya',
    intro: 'Latihan mandiri dari fisioterapis dikumpulkan di halaman ini.',
    detail:
      'Setiap program berisi gerakan dan petunjuknya. Kalau belum ada, akan muncul keterangan bahwa fisioterapis belum membagikan program.',
  },
  {
    id: 'patient-documents',
    detailTitle: 'Daftar dokumen',
    path: '/dashboard/documents',
    title: 'Dokumen',
    intro: 'Semua dokumen dari fisioterapis ada di halaman ini.',
    detail:
      'Buka atau unduh berkas yang Anda butuhkan. Kalau daftarnya kosong, berarti belum ada dokumen yang dibagikan.',
  },
  {
    id: 'patient-history',
    detailTitle: 'Daftar kunjungan',
    path: '/dashboard/history',
    title: 'Riwayat',
    intro: 'Riwayat kunjungan dan catatan terapi yang sudah selesai tersimpan di sini.',
    detail:
      'Pilih salah satu kunjungan untuk membaca catatannya. Kalau belum ada, halaman akan menampilkan keterangan singkat.',
  },
  {
    id: 'patient-profile',
    detailTitle: 'Lengkapi data',
    path: '/dashboard/profile',
    title: 'Data Saya',
    intro: 'Atur identitas, alamat, kontak darurat, dan keamanan akun lewat halaman ini.',
    detail: 'Bagian yang masih kosong bisa dilengkapi kapan saja lewat Identitas, Alamat, Darurat, atau Keamanan.',
  },
  {
    id: 'patient-sessions',
    detailTitle: 'Perangkat yang masuk',
    path: '/dashboard/sessions',
    title: 'Perangkat & Sesi Masuk',
    intro: 'Halaman ini menunjukkan perangkat dan sesi yang sedang masuk ke akun Anda.',
    detail: 'Kalau ada perangkat yang tidak Anda kenali, keluarkan sesinya dari sini.',
  },
  {
    id: 'patient-notifications',
    detailTitle: 'Daftar pemberitahuan',
    path: '/dashboard/notifications',
    title: 'Notifikasi',
    intro: 'Pemberitahuan soal jadwal, catatan terapi, dan aktivitas akun muncul di halaman ini.',
    detail: 'Yang belum dibaca ditandai. Kalau belum ada kabar baru, daftarnya akan kosong.',
  },
  {
    id: 'patient-consent',
    detailTitle: 'Status persetujuan',
    path: '/dashboard/consent',
    title: 'Persetujuan & Privasi',
    intro: 'Halaman ini menjelaskan persetujuan dan cara menjaga privasi data Anda.',
    detail:
      'Baca ringkasannya, lalu tentukan pilihan yang paling nyaman untuk Anda. Status persetujuan tampil di bagian ini.',
  },
  {
    id: 'patient-intake',
    detailTitle: 'Isi formulir',
    path: '/dashboard/intake',
    title: 'Formulir Awal',
    intro: 'Formulir awal ini berisi data dan keluhan yang dibutuhkan fisioterapis.',
    detail: 'Isi bagian yang Anda ketahui dulu. Kalau ada yang terlewat, formulirnya bisa dilengkapi nanti.',
  },
];

/**
 * Tour per halaman pasien. Sengaja hanya menyorot isi halaman itu sendiri —
 * penjelasan menu global sudah ada di tour Beranda, jadi tidak diulang di sini.
 */
export const patientPageTours: ProductTourDefinition[] = PAGE_SEEDS.map((seed) => ({
  id: seed.id,
  title: seed.title,
  roles: ['USER'],
  match: (pathname) => pathname === seed.path,
  readyTargets: ['[data-tour="dashboard-main"]', '[data-tour="page-header"]'],
  steps: [
    {
      id: 'page-header',
      title: seed.title,
      description: seed.intro,
      target: '[data-tour="page-header"]',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'page-content',
      title: seed.detailTitle,
      description: seed.detail,
      target: '[data-tour="dashboard-main"]',
      side: 'top',
      align: 'center',
    },
  ],
}));
