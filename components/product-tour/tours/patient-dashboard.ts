import type { ProductTourDefinition } from '../product-tour.types';

export const patientDashboardTour: ProductTourDefinition = {
  id: 'patient-dashboard',
  title: 'Panduan Portal Pasien',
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
      title: 'Selamat datang di Portal Pasien',
      description:
        'Di sini Anda dapat melihat jadwal terapi, rekam medis, latihan mandiri, dan dokumen pribadi.',
      target: '[data-tour="dashboard-topbar"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'sidebar',
      title: 'Sidebar navigasi',
      description:
        'Di desktop, sidebar menjadi navigasi utama. Menu dikelompokkan menjadi Menu, Terapi, dan Akun agar mudah ditemukan.',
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
      id: 'menu-group',
      title: 'Menu utama',
      description:
        'Kelompok Menu berisi Beranda dan Jadwal. Gunakan bagian ini untuk berpindah ke halaman utama portal dan pengelolaan jadwal.',
      target: '[data-tour="nav-group-menu"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'home',
      title: 'Beranda',
      description: 'Kembali ke ringkasan portal kapan saja melalui menu Beranda.',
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
      title: 'Progres dan rekam medis',
      description:
        'Menu Progres membuka rekam medis dan ringkasan evaluasi fisioterapis yang dibagikan kepada Anda.',
      target: '[data-tour="nav-progress"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'history',
      title: 'Catatan kunjungan',
      description:
        'Menu Catatan berisi riwayat kunjungan dan sesi terapi yang pernah Anda jalani.',
      target: '[data-tour="nav-history"]',
      side: 'top',
      align: 'center',
    },
    {
      id: 'therapy-group',
      title: 'Menu Terapi',
      description:
        'Kelompok Terapi berisi Rekam Medis, Latihan Saya, Dokumen, dan Riwayat kunjungan.',
      target: '[data-tour="nav-group-terapi"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'exercises',
      title: 'Latihan Saya',
      description: 'Lihat program latihan mandiri yang diberikan fisioterapis.',
      target: '[data-tour="nav-exercises"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'documents',
      title: 'Dokumen',
      description: 'Dokumen yang dibagikan untuk Anda tersimpan di menu ini.',
      target: '[data-tour="nav-documents"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'account-group',
      title: 'Menu Akun',
      description:
        'Kelompok Akun berisi Data Saya, Perangkat & Sesi, Notifikasi, dan Consent & Privasi.',
      target: '[data-tour="nav-group-akun"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'overview',
      title: 'Ringkasan perkembangan',
      description:
        'Kartu ini merangkum hasil evaluasi terbaru. Angka dan grafik membantu memantau perkembangan, bukan menggantikan konsultasi klinis.',
      target: '[data-tour="patient-overview"]',
      side: 'left',
      align: 'start',
    },
    {
      id: 'schedule',
      title: 'Jadwal terapi Anda',
      description:
        'Bagian ini menampilkan jadwal berikutnya atau form untuk mengajukan jadwal terapi baru.',
      target: '[data-tour="patient-schedule"]',
      side: 'top',
      align: 'start',
    },
    {
      id: 'account',
      title: 'Menu akun',
      description:
        'Gunakan menu akun untuk membuka profil, mengulang panduan ini, atau keluar dari portal.',
      target: '[data-tour="dashboard-account"]',
      side: 'bottom',
      align: 'end',
    },
    {
      id: 'mobile-more',
      title: 'Menu lainnya',
      description:
        'Di ponsel, tombol Menu membuka daftar lengkap navigasi dan opsi akun.',
      target: '[data-tour="nav-more"]',
      side: 'top',
      align: 'center',
    },
  ],
};
