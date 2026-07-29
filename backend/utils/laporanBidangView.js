// Bentuk tampilan laporan bidang yang dipakai bersama oleh rute Kabag
// (GET /api/laporan/bidang) dan rute Sekretaris (GET /api/laporan/sekretaris),
// supaya keduanya mengembalikan struktur yang persis sama.
//
// Alur ini tanpa status: tidak ada persetujuan, penolakan, maupun antrean
// tinjauan. Laporan bidang cukup dikirim, lalu dibaca Sekretaris sebagai PDF.

import { bidang, users, laporan_pegawai, laporan_bidang } from '../data/mockData.js'
import { todayIso } from './tanggal.js'

const namaBidang = (id) => bidang.find(b => b.id === id)?.nama ?? 'Tidak diketahui'
const akunKabag = (id) => users.find(u => u.role === 'kabag' && u.bidang_id === id)
const kepalaBidang = (id) => akunKabag(id)?.nama ?? 'Belum ditetapkan'
const namaPegawai = (nip) => users.find(u => u.nip === nip)?.nama ?? 'Tidak diketahui'

// Laporan staf yang ikut terkompilasi — disertai nama_pegawai karena generator
// PDF membutuhkannya untuk kolom "Nama Pegawai".
function detailLaporan(laporanIds = []) {
  return laporan_pegawai
    .filter(p => laporanIds.includes(p.id))
    .map(p => ({ ...p, nama_pegawai: namaPegawai(p.nip_pegawai) }))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.id - b.id)
}

export function enrichLaporanBidang(l) {
  return {
    ...l,
    nama_bidang: namaBidang(l.bidang_id),
    // Identitas yang dikirim Kabag saat kompilasi diutamakan; data akun jadi cadangan.
    kepala_bidang: l.nama_kabag ?? kepalaBidang(l.bidang_id),
    // NIP dipakai blok metadata dan tanda tangan pada PDF.
    kepala_bidang_nip: l.nip_kabag ?? akunKabag(l.bidang_id)?.nip ?? null,
    // Nama lama tetap disediakan agar mapper frontend tidak perlu bercabang.
    ringkasan: l.rangkuman_teks ?? l.ringkasan ?? '',
    jumlah_laporan: (l.laporan_ids ?? []).length,
    detail_laporan: detailLaporan(l.laporan_ids ?? []),
  }
}

/** Urutan terbaru dulu — pakai waktu kompilasi bila ada, jatuh ke tanggal laporan. */
export function urutTerbaru(a, b) {
  return (b.dibuat_pada ?? b.tanggal).localeCompare(a.dibuat_pada ?? a.tanggal)
}

/** Metrik sederhana tanpa status untuk dashboard Sekretaris. */
export function statistikLaporanBidang(daftar = laporan_bidang) {
  const hariIni = todayIso()
  const masukHariIni = daftar.filter(l => l.tanggal === hariIni)

  return {
    // Jumlah dokumen yang masuk hari ini — satu unit bisa mengirim lebih dari satu.
    laporan_hari_ini: masukHariIni.length,
    // Banyaknya unit yang sudah melapor hari ini; nilainya tidak akan melebihi
    // jumlah unit terdaftar, sehingga cocok ditampilkan sebagai "X / 4".
    bidang_hari_ini: new Set(masukHariIni.map(l => l.bidang_id)).size,
    // Unit yang pernah mengirim laporan sama sekali.
    bidang_aktif: new Set(daftar.map(l => l.bidang_id)).size,
    total_laporan: daftar.length,
    total_bidang: bidang.length,
  }
}
