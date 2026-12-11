import type { ProductTourDefinition } from '../product-tour.types';

export const patientDashboardTour: ProductTourDefinition = {
  id: 'patient-dashboard',
  title: 'Panduan Halaman Pasien',
  roles: ['USER'],
  match: (pathname) => pathname === '/dashboard',
  readyTargets: ['[data-tour="dashboard-topbar"]', '[data-tour="patient-schedule"]', '[data-tour="patient-overview"]'],
  steps: [
    {
      id: 'topbar',
      title: 'Kenalan dulu, yuk',
      description:
        'Halaman ini tempat Anda memantau terapi: jadwal, catatan dari fisioterapis, latihan di rumah, sampai dokumen pribadi. Panduannya singkat saja.',
      target: '[data-tour="dashboard-topbar"]',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'sidebar',
      title: 'Menu lengkap di kiri',
      description:
        'Kalau pakai laptop atau komputer, semua halaman ada di menu kiri. Isinya dibagi ke Menu, Terapi, dan Akun supaya mudah dicari.',
      target: '[data-tour="dashboard-sidebar"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'mobile-nav',
      title: 'Di ponsel, menu ada di bawah',
      description:
        'Beranda, Jadwal, Progres, Catatan, dan Menu pindah ke bagian bawah layar. Tombol Menu paling ujung membuka halaman lain dan pengaturan akun.',
      target: '[data-tour="dashboard-mobile-nav"]',
      side: 'top',
      align: 'center',
    },
    {
      id: 'appointments',
      title: 'Atur jadwal',
      description: 'Mau lihat kalender, daftar sesi, atau minta ganti jadwal? Semuanya ada di menu Jadwal.',
      target: ['[data-tour="nav-jadwal"]', '[data-tour="nav-appointments"]'],
      side: 'right',
      align: 'start',
    },
    {
      id: 'progress',
      title: 'Catatan dari fisioterapis',
      description: 'Menu Progres menyimpan catatan terapi dan ringkasan hasil pemeriksaan tiap sesi.',
      target: '[data-tour="nav-progress"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'therapy-group',
      title: 'Latihan dan dokumen',
      description: 'Latihan mandiri, dokumen dari fisioterapis, dan riwayat kunjungan ada di grup Terapi.',
      target: '[data-tour="nav-group-terapi"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'account-group',
      title: 'Semua soal akun',
      description: 'Data pribadi, perangkat yang sedang masuk, notifikasi, dan persetujuan privasi ada di grup Akun.',
      target: '[data-tour="nav-group-akun"]',
      side: 'right',
      align: 'start',
    },
    {
      id: 'overview',
      title: 'Ringkasan perkembangan',
      description:
        'Angka dan grafik di sini merangkum hasil pemeriksaan terbaru. Berguna untuk melihat arah perkembangan, tapi tetap bukan pengganti pemeriksaan langsung.',
      target: '[data-tour="patient-overview"]',
      side: 'left',
      align: 'start',
    },
    {
      id: 'schedule',
      title: 'Jadwal terapi Anda',
      description:
        'Jadwal berikutnya tampil di sini. Kalau belum ada, Anda bisa mengirim pengajuan jadwal baru dari bagian ini.',
      target: '[data-tour="patient-schedule"]',
      side: 'top',
      align: 'start',
    },
    {
      id: 'account',
      title: 'Panduan bisa diputar ulang',
      description: 'Lewat menu akun di pojok ini Anda bisa membuka profil, mengulang panduan, atau keluar.',
      target: '[data-tour="dashboard-account"]',
      side: 'bottom',
      align: 'end',
    },
  ],
};
