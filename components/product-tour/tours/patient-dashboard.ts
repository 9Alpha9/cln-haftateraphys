import type { ProductTourDefinition } from '../product-tour.types';

export const patientDashboardTour: ProductTourDefinition = {
  id: 'patient-dashboard',
  title: 'Panduan Halaman Pasien',
  roles: ['USER'],
  match: (pathname) => pathname === '/dashboard',
  readyTargets: [
    '[data-tour="dashboard-topbar"]',
    '[data-tour="patient-schedule"]',
    '[data-tour="patient-overview"]',
  ],
  steps: [
    {
      id: 'topbar',
      title: 'Selamat datang',
      description:
        'Di halaman ini Anda bisa melihat jadwal terapi, catatan terapi, latihan mandiri, dan dokumen pribadi.',
      target: '[data-tour="dashboard-topbar"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'sidebar',
      title: 'Menu di sisi kiri',
      description:
        'Kalau memakai komputer, menu utama ada di sisi kiri. Isinya dikelompokkan jadi Menu, Terapi, dan Akun supaya lebih mudah dicari.',
      target: '[data-tour="dashboard-sidebar"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'mobile-nav',
      title: 'Menu di bagian bawah',
      description:
        'Kalau memakai ponsel, menu utama ada di bagian bawah. Isinya Beranda, Jadwal, Progres, Catatan, dan Menu lainnya.',
      target: '[data-tour="dashboard-mobile-nav"]',
      side: 'top',
      align: 'center',
    },
    {
      id: 'menu-group',
      title: 'Menu utama',
      description:
        'Bagian ini berisi Beranda dan Jadwal. Dari sini Anda bisa kembali ke halaman utama atau mengatur jadwal terapi.',
      target: '[data-tour="nav-group-menu"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'home',
      title: 'Beranda',
      description: 'Kembali ke halaman utama kapan saja lewat menu Beranda.',
      target: '[data-tour="nav-home"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'appointments',
      title: 'Menu Jadwal',
      description:
        'Buka menu Jadwal untuk melihat kalender, daftar sesi, dan mengajukan perubahan jadwal.',
      target: ['[data-tour="nav-jadwal"]', '[data-tour="nav-appointments"]'],
      side: 'right',
      align: 'start',
    },
    {
      id: 'progress',
      title: 'Progres dan catatan terapi',
      description:
        'Menu Progres membuka catatan terapi dan ringkasan hasil pemeriksaan dari fisioterapis.',
      target: '[data-tour="nav-progress"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'history',
      title: 'Catatan kunjungan',
      description:
        'Menu Catatan berisi riwayat kunjungan dan sesi terapi yang sudah Anda jalani.',
      target: '[data-tour="nav-history"]',
      side: 'top',
      align: 'center',
    },
    {
      id: 'therapy-group',
      title: 'Menu Terapi',
      description:
        'Di menu Terapi ada Rekam Medis, Latihan Saya, Dokumen, dan Riwayat kunjungan.',
      target: '[data-tour="nav-group-terapi"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'exercises',
      title: 'Latihan Saya',
      description: 'Lihat latihan mandiri yang diberikan fisioterapis.',
      target: '[data-tour="nav-exercises"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'documents',
      title: 'Dokumen',
      description: 'Dokumen dari fisioterapis untuk Anda ada di menu ini.',
      target: '[data-tour="nav-documents"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'account-group',
      title: 'Menu Akun',
      description:
        'Di menu Akun ada Data Saya, Perangkat & Sesi, Notifikasi, dan Persetujuan & Privasi.',
      target: '[data-tour="nav-group-akun"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'overview',
      title: 'Ringkasan perkembangan',
      description:
        'Bagian ini merangkum hasil pemeriksaan terbaru. Angka dan grafik membantu melihat perkembangan, tapi bukan pengganti pemeriksaan langsung.',
      target: '[data-tour="patient-overview"]',
      side: 'left',
      align: 'start',
    },
    {
      id: 'schedule',
      title: 'Jadwal terapi Anda',
      description:
        'Di sini ada jadwal terapi berikutnya atau formulir untuk mengajukan jadwal baru.',
      target: '[data-tour="patient-schedule"]',
      side: 'top',
      align: 'start',
    },
    {
      id: 'account',
      title: 'Menu akun',
      description:
        'Gunakan menu akun untuk membuka profil, mengulang panduan, atau keluar dari halaman pasien.',
      target: '[data-tour="dashboard-account"]',
      side: 'bottom',
      align: 'end',
    },
    {
      id: 'mobile-more',
      title: 'Menu lainnya',
      description:
        'Di ponsel, tombol Menu membuka daftar lengkap menu dan pengaturan akun.',
      target: '[data-tour="nav-more"]',
      side: 'top',
      align: 'center',
    },
  ],
};
