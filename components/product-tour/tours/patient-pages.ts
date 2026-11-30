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
  description: string;
  emptyHint: string;
};

const PAGE_SEEDS: PatientPageTourSeed[] = [
  {
    id: 'patient-appointments',
    path: '/dashboard/appointments',
    title: 'Halaman Jadwal',
    description:
      'Di sini Anda dapat memilih fisioterapis, tanggal, dan jam terapi, lalu mengajukan jadwal.',
    emptyHint:
      'Jika belum ada jadwal atau sesi, form pengajuan dan empty state akan tetap menjelaskan langkah yang bisa Anda lakukan.',
  },
  {
    id: 'patient-exercises',
    path: '/dashboard/exercises',
    title: 'Latihan Saya',
    description: 'Halaman ini berisi program latihan mandiri yang dibagikan fisioterapis.',
    emptyHint:
      'Jika program belum tersedia, halaman akan menampilkan keterangan bahwa latihan belum dibagikan.',
  },
  {
    id: 'patient-documents',
    path: '/dashboard/documents',
    title: 'Dokumen',
    description: 'Dokumen pendukung yang dibagikan fisioterapis untuk Anda tersimpan di halaman ini.',
    emptyHint:
      'Jika belum ada dokumen, empty state akan menjelaskan bahwa belum ada file yang dibagikan.',
  },
  {
    id: 'patient-history',
    path: '/dashboard/history',
    title: 'Riwayat',
    description: 'Halaman ini menampilkan riwayat rekam medis dan evaluasi sesi terapi Anda.',
    emptyHint:
      'Jika belum ada riwayat, halaman akan menampilkan keterangan bahwa belum ada rekam medis.',
  },
  {
    id: 'patient-profile',
    path: '/dashboard/profile',
    title: 'Data Saya',
    description: 'Kelola identitas, alamat, kontak darurat, dan keamanan akun Anda.',
    emptyHint:
      'Data yang belum diisi dapat dilengkapi melalui tab Identitas, Alamat, Darurat, atau Keamanan.',
  },
  {
    id: 'patient-sessions',
    path: '/dashboard/sessions',
    title: 'Perangkat & Sesi',
    description: 'Halaman ini menampilkan perangkat dan sesi login yang sedang aktif.',
    emptyHint:
      'Jika tidak ada sesi lain, daftar akan kosong dan menjelaskan bahwa tidak ada perangkat tambahan.',
  },
  {
    id: 'patient-notifications',
    path: '/dashboard/notifications',
    title: 'Notifikasi',
    description: 'Pemberitahuan tentang jadwal, rekam medis, dan aktivitas akun Anda.',
    emptyHint:
      'Jika belum ada notifikasi, empty state akan menampilkan keterangan bahwa belum ada pemberitahuan.',
  },
  {
    id: 'patient-consent',
    path: '/dashboard/consent',
    title: 'Consent & Privasi',
    description: 'Halaman ini menjelaskan persetujuan dan pengelolaan privasi data Anda.',
    emptyHint:
      'Jika belum ada keputusan, status persetujuan akan ditampilkan kosong beserta penjelasannya.',
  },
  {
    id: 'patient-intake',
    path: '/dashboard/intake',
    title: 'Formulir Intake',
    description: 'Formulir awal berisi data dan keluhan yang diperlukan fisioterapis.',
    emptyHint:
      'Jika formulir belum diisi, halaman akan menampilkan form kosong yang siap dilengkapi.',
  },
];

/** Tour generik per halaman pasien — tetap muncul walau halaman belum berisi data. */
export const patientPageTours: ProductTourDefinition[] = PAGE_SEEDS.map((seed) => ({
  id: seed.id,
  title: `Panduan ${seed.title}`,
  roles: ['USER'],
  match: (pathname) => pathname === seed.path,
  readyTargets: ['[data-tour="dashboard-main"]', '[data-tour="page-header"]'],
  steps: [
    {
      id: 'topbar',
      title: 'Navigasi atas',
      description:
        'Bagian atas menampilkan waktu, notifikasi, dan menu akun. Gunakan menu akun untuk mengulang panduan kapan saja.',
      target: '[data-tour="dashboard-topbar"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'sidebar',
      title: 'Sidebar navigasi',
      description:
        'Di desktop, sidebar mengelompokkan Menu, Terapi, dan Akun. Gunakan sidebar untuk berpindah halaman.',
      target: '[data-tour="dashboard-sidebar"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'mobile-nav',
      title: 'Navigasi bawah',
      description:
        'Di ponsel, gunakan navigasi bawah untuk Beranda, Jadwal, Progres, Catatan, dan Menu lainnya.',
      target: '[data-tour="dashboard-mobile-nav"]',
      side: 'top',
      align: 'center',
    },
    {
      id: 'page-header',
      title: seed.title,
      description: `${seed.description} ${seed.emptyHint}`,
      target: '[data-tour="page-header"]',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'page-content',
      title: 'Area halaman',
      description:
        'Semua informasi halaman ini ditampilkan di area ini. Jika datanya belum tersedia, ikuti keterangan empty state yang muncul.',
      target: '[data-tour="dashboard-main"]',
      side: 'top',
      align: 'center',
    },
    {
      id: 'account',
      title: 'Menu akun',
      description:
        'Buka menu akun untuk profil, panduan interaktif, atau keluar dari portal.',
      target: '[data-tour="dashboard-account"]',
      side: 'bottom',
      align: 'end',
    },
    {
      id: 'mobile-more',
      title: 'Menu lainnya',
      description: 'Di ponsel, tombol Menu membuka daftar lengkap navigasi dan opsi akun.',
      target: '[data-tour="nav-more"]',
      side: 'top',
      align: 'center',
    },
  ],
}));
