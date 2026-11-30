/**
 * Aturan UX pemilihan slot jadwal pasien.
 *
 * Hold bersifat client-side: memberi batas waktu mengisi pengajuan agar slot
 * tidak dipilih terlalu lama. Slot TIDAK dikunci di server; validasi konflik
 * tetap dilakukan saat pengajuan dikirim dan saat terapis menyetujui.
 */
export const SLOT_HOLD_MS = 10 * 60 * 1000;
