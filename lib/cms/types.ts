import type { LocalizedText } from "@/lib/catalog/types";
import type { EntryKind } from "@/lib/content/types";

export type StaffRole = "editor" | "publisher";

export interface StaffUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly role: StaffRole;
  /** Staf nonaktif tetap tersimpan demi jejak audit, tetapi ditolak saat login (AC-06.2). */
  readonly active: boolean;
}

export type EntryStatus = "draft" | "in_review" | "published" | "archived";

/** Kanal izin tayang (BR-03). `nameSearch` adalah kanal P1 yang dicabut bersama `gallery`. */
export type Channel = "kiosk" | "gallery" | "nameSearch";

export interface ChannelGrant {
  /** Referensi bukti izin internal sekolah. Privat: tidak tampil di publik dan tidak ditulis ke log. */
  readonly evidence: string;
  readonly grantedAt: string;
  readonly grantedBy: string;
}

/** Alasan pencabutan/arsip; privat untuk jejak internal dan tidak masuk ringkasan audit (I-04). */
export interface PrivateReason {
  readonly action: "revoke-gallery" | "revoke-nameSearch" | "revoke-kiosk" | "archive";
  readonly reason: string;
  readonly at: string;
  readonly by: string;
}

export interface CmsImage {
  readonly id: string;
  readonly src: string | null;
  readonly alt: LocalizedText;
  readonly caption: LocalizedText;
}

export interface CmsEntry {
  /** Slug unik tanpa nama pribadi (BR-01). */
  readonly id: string;
  /** Nomor versi konten; naik saat arsip dipulihkan menjadi draf (AC-08.6). */
  readonly contentVersion: number;
  /** Nomor revisi untuk optimistic locking saat menyimpan draf (AC-07.5). */
  readonly revision: number;
  readonly status: EntryStatus;
  readonly menuSlug: string;
  readonly collectionSlug: string;
  readonly kind: EntryKind;
  readonly title: LocalizedText;
  readonly shortSummary: LocalizedText;
  readonly narrative: LocalizedText;
  readonly year: number | null;
  readonly images: readonly CmsImage[];
  readonly permissions: Partial<Record<Channel, ChannelGrant>>;
  /** Alasan pencabutan izin atau pengarsipan; tidak pernah ditulis ke ringkasan audit. */
  readonly privateReasons?: readonly PrivateReason[];
  readonly reviewNote: string | null;
  readonly createdAt: string;
  readonly createdBy: string;
  readonly updatedAt: string;
  readonly updatedBy: string;
}

export interface AuditEvent {
  readonly id: string;
  readonly at: string;
  readonly actorId: string;
  readonly action: string;
  readonly entryId: string | null;
  readonly summary: string;
}

export interface PlaylistItem {
  readonly entryId: string;
  readonly active: boolean;
}

export interface PlaylistState {
  readonly version: number;
  readonly items: readonly PlaylistItem[];
  readonly updatedAt: string;
  readonly updatedBy: string;
}

export interface CmsState {
  readonly staff: readonly StaffUser[];
  readonly entries: readonly CmsEntry[];
  readonly audit: readonly AuditEvent[];
  readonly playlist: PlaylistState;
}

/** Isian draf dari formulir CMS. Semua teks wajib punya versi EN dan ID (BR-02). */
export interface DraftInput {
  readonly id: string;
  readonly menuSlug: string;
  readonly collectionSlug: string;
  readonly kind: EntryKind;
  readonly title: LocalizedText;
  readonly shortSummary: LocalizedText;
  readonly narrative: LocalizedText;
  readonly year: number | null;
}

export interface ImageInput {
  readonly src: string | null;
  readonly alt: LocalizedText;
  readonly caption: LocalizedText;
}

export interface FieldError {
  readonly field: string;
  readonly message: string;
}
