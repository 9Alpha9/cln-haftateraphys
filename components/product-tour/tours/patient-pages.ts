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
      'Di sini Anda bisa memilih fisioterapis, tanggal, dan jam terapi, lalu mengajukan jadwal.',
    emptyHint:
      'Kalau belum ada jadwal atau sesi, formulir pengajuan dan keterangan kosong akan tetap memandu langkah berikutnya.',
  },
  {
    id: 'patient-exercises',
    path: '/dashboard/exercises',
    title: 'Latihan Saya',
    description: 'Halaman ini berisi latihan mandiri yang dibagikan fisioterapis.',
    emptyHint:
      'Kalau latihan belum tersedia, halaman akan memberi tahu bahwa fisioterapis belum membagikan program.',
  },
  {
    id: 'patient-documents',
    path: '/dashboard/documents',
    title: 'Dokumen',
    description: 'Dokumen dari fisioterapis untuk Anda ada di halaman ini.',
    emptyHint:
      'Kalau belum ada dokumen, halaman akan memberi tahu bahwa belum ada berkas yang dibagikan.',
  },
  {
    id: 'patient-history',
    path: '/dashboard/history',
    title: 'Riwayat',
    description: 'Halaman ini berisi riwayat catatan terapi dan hasil pemeriksaan sesi Anda.',
    emptyHint:
      'Kalau belum ada riwayat, halaman akan memberi tahu bahwa belum ada catatan terapi.',
  },
  {
    id: 'patient-profile',
    path: '/dashboard/profile',
    title: 'Data Saya',
    description: 'Atur identitas, alamat, kontak darurat, dan keamanan akun Anda.',
    emptyHint:
      'Data yang masih kosong bisa dilengkapi lewat bagian Identitas, Alamat, Darurat, atau Keamanan.',
  },
  {
    id: 'patient-sessions',
    path: '/dashboard/sessions',
    title: 'Perangkat & Sesi Masuk',
    description: 'Halaman ini menampilkan perangkat dan sesi yang sedang masuk ke akun Anda.',
    emptyHint:
      'Kalau tidak ada perangkat lain, daftar akan kosong dan memberi tahu bahwa tidak ada perangkat tambahan.',
  },
  {
    id: 'patient-notifications',
    path: '/dashboard/notifications',
    title: 'Notifikasi',
    description: 'Pemberitahuan tentang jadwal, catatan terapi, dan aktivitas akun Anda.',
    emptyHint:
      'Kalau belum ada pemberitahuan, halaman akan memberi tahu bahwa belum ada notifikasi.',
  },
  {
    id: 'patient-consent',
    path: '/dashboard/consent',
    title: 'Persetujuan & Privasi',
    description: 'Halaman ini menjelaskan persetujuan dan cara menjaga privasi data Anda.',
    emptyHint:
      'Kalau belum ada keputusan, status persetujuan akan tampil kosong beserta penjelasannya.',
  },
  {
    id: 'patient-intake',
    path: '/dashboard/intake',
    title: 'Formulir Awal',
    description: 'Formulir awal berisi data dan keluhan yang dibutuhkan fisioterapis.',
    emptyHint:
      'Kalau formulir belum diisi, halaman akan menampilkan formulir kosong yang siap dilengkapi.',
  },
];

/** Tour per halaman pasien — tetap muncul walau halaman belum berisi data. */
export const patientPageTours: ProductTourDefinition[] = PAGE_SEEDS.map((seed) => ({
  id: seed.id,
  title: `Panduan ${seed.title}`,
  roles: ['USER'],
  match: (pathname) => pathname === seed.path,
  readyTargets: ['[data-tour="dashboard-main"]', '[data-tour="page-header"]'],
  steps: [
    {
      id: 'topbar',
      title: 'Bagian atas',
      description:
        'Di bagian atas ada waktu, notifikasi, dan menu akun. Menu akun bisa dipakai untuk mengulang panduan kapan saja.',
      target: '[data-tour="dashboard-topbar"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'sidebar',
      title: 'Menu di sisi kiri',
      description:
        'Kalau memakai komputer, menu utama ada di sisi kiri. Isinya dibagi jadi Menu, Terapi, dan Akun.',
      target: '[data-tour="dashboard-sidebar"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'mobile-nav',
      title: 'Menu di bagian bawah',
      description:
        'Kalau memakai ponsel, menu utama ada di bawah. Isinya Beranda, Jadwal, Progres, Catatan, dan Menu lainnya.',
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
      title: 'Isi halaman',
      description:
        'Semua informasi halaman ini ada di bagian ini. Kalau datanya belum ada, akan muncul keterangan yang memandu langkah berikutnya.',
      target: '[data-tour="dashboard-main"]',
      side: 'top',
      align: 'center',
    },
    {
      id: 'account',
      title: 'Menu akun',
      description: 'Buka menu akun untuk melihat profil, mengulang panduan, atau keluar.',
      target: '[data-tour="dashboard-account"]',
      side: 'bottom',
      align: 'end',
    },
    {
      id: 'mobile-more',
      title: 'Menu lainnya',
      description: 'Di ponsel, tombol Menu membuka daftar lengkap menu dan pengaturan akun.',
      target: '[data-tour="nav-more"]',
      side: 'top',
      align: 'center',
    },
  ],
}));
