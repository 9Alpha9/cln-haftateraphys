/**
 * Sumber data kanonik untuk hubungan kontak darurat.
 *
 * Dipakai lintas role (USER Data Saya, form kontak darurat admin/terapis)
 * supaya daftar pilihan tidak pernah diduplikasi per halaman.
 */

/** Nilai pilihan "lainnya" — isian spesifik diisi pada input terpisah. */
export const OTHER_RELATIONSHIP_VALUE = 'Lainnya';

export const EMERGENCY_CONTACT_RELATIONSHIP_OPTIONS = [
  'Suami',
  'Istri',
  'Ayah',
  'Ibu',
  'Anak',
  'Kakak',
  'Adik',
  'Kakek',
  'Nenek',
  'Kerabat',
  'Wali',
  'Teman',
  OTHER_RELATIONSHIP_VALUE,
] as const;

export type EmergencyContactRelationshipOption =
  (typeof EMERGENCY_CONTACT_RELATIONSHIP_OPTIONS)[number];

export type EmergencyContactRelationshipMatch = {
  /** Nilai yang terpilih pada Select (opsi kanonik atau `Lainnya`). */
  choice: string;
  /** Isian spesifik bila nilai lama di luar daftar pilihan. */
  other: string;
};

/**
 * Memetakan nilai yang tersimpan ke state Select.
 *
 * Nilai lama (mis. "Tetangga") di luar daftar pilihan tetap dipertahankan:
 * di-map ke `Lainnya` dengan isi spesifik pada field terpisah.
 */
export function matchEmergencyContactRelationship(
  value?: string | null,
): EmergencyContactRelationshipMatch {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return { choice: '', other: '' };

  const matched = EMERGENCY_CONTACT_RELATIONSHIP_OPTIONS.find(
    (option) => option.toLowerCase() === trimmed.toLowerCase(),
  );
  if (matched) return { choice: matched, other: '' };

  return { choice: OTHER_RELATIONSHIP_VALUE, other: trimmed };
}

/** Menyusun nilai akhir yang disimpan ke database dari pilihan Select + isian khusus. */
export function resolveEmergencyContactRelationship(choice: string, other: string): string {
  const trimmedChoice = (choice ?? '').trim();
  if (!trimmedChoice) return '';
  if (trimmedChoice === OTHER_RELATIONSHIP_VALUE) return (other ?? '').trim();
  return trimmedChoice;
}
