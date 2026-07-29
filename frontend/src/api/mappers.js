// Menjembatani penamaan field backend (snake_case, Bahasa Indonesia)
// dengan bentuk yang sudah dipakai komponen UI.
//
// Alur tanpa status: tidak ada lagi field status pada kedua bentuk data.

import { formatDisplayDate, formatDateTime, jamMenit } from '../utils/date'

// Lampiran disimpan sebagai { nama, data } — data berupa data URL Base64.
function mapFoto(photos) {
  if (!Array.isArray(photos)) return []
  return photos.map((p, i) =>
    typeof p === 'string'
      ? { nama: p, data: '' }
      : { nama: p?.nama ?? `foto-${i + 1}`, data: typeof p?.data === 'string' ? p.data : '' },
  )
}

export function mapLaporanPegawai(l) {
  return {
    id: l.id,
    iso: l.tanggal,
    date: formatDisplayDate(l.tanggal),
    // Catatan opsional dari pegawai — teks polos, bukan HTML.
    keterangan: l.keterangan ?? '',
    photos: mapFoto(l.photos),
    nip: l.nip_pegawai,
    name: l.nama_pegawai ?? '',
    // Terkunci setelah Kepala Bidang mengompilasi — Edit & Hapus dinonaktifkan.
    isCompiled: Boolean(l.isCompiled),
  }
}

export function mapLaporanBidang(l) {
  return {
    id: l.id,
    iso: l.tanggal,
    division: l.nama_bidang,
    lead: l.kepala_bidang,
    leadNip: l.kepala_bidang_nip ?? null,
    submitted: formatDateTime(l.dibuat_pada, l.tanggal),
    // Jam pengiriman saja — dipakai widget kepatuhan bidang.
    waktu: jamMenit(l.dibuat_pada),
    // Rangkuman yang diketik Kabag — HTML dari rich text editor.
    summary: l.ringkasan,
    // Lampiran bukti kinerja staf — hanya untuk ditinjau Kabag di layar;
    // sengaja tidak ikut dicetak ke PDF Sekretaris.
    detail: (l.detail_laporan ?? []).map(mapLaporanPegawai),
  }
}
