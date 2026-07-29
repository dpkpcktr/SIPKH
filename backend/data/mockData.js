// Data mock in-memory — pengganti database sementara.
// Semua perubahan hilang setiap kali server di-restart.

// Empat unit kerja yang mengirim laporan kepada Sekretaris.
// Daftar ini adalah satu-satunya sumber kebenaran nama bidang di seluruh sistem;
// frontend mengambilnya lewat GET /api/bidang, tidak ada yang di-hardcode di UI.
export const bidang = [
  { id: 1, nama: 'Sub Bagian Umum' },
  { id: 2, nama: 'Sub Bagian Program dan Keuangan' },
  { id: 3, nama: 'Bidang Penataan Ruang dan Pertanahan' },
  { id: 4, nama: 'Bidang Penataan Bangunan dan Lingkungan' },
  { id: 5, nama: 'Bidang Perumahan, Kawasan Permukiman dan Bangunan Pemerintah' },
]

// Tepat satu akun demo per peran.
// Pegawai dan Kabag sengaja ditempatkan pada bidang yang sama (id 4) agar alur
// Pegawai → Kabag → Sekretaris bisa diuji utuh dengan satu akun tiap peran.
export const users = [
  { nip: '198604122010012011', nama: 'Irma Suryani, S.Sos.', password: 'pegawai123', role: 'pegawai', bidang_id: 4 },
  { nip: '197305181998032005', nama: 'Ir. Hj. Suhartini, M.T.', password: 'kabag123', role: 'kabag', bidang_id: 4 },
  { nip: '196811121994031006', nama: 'Drs. Bambang Setiawan, M.Si.', password: 'sekretaris123', role: 'sekretaris', bidang_id: null },
]

// Sengaja kosong — tabel dimulai tanpa data sama sekali.
// Bentuk: { id, nip_pegawai, tanggal, keterangan, photos[], dibuat_pada }
// Tanpa properti status: alur pelaporan tidak lagi mengenal persetujuan.
export const laporan_pegawai = []

// Sengaja kosong — terisi hanya setelah Kabag menekan "Compile & Kirim PDF".
// Bentuk: { id, bidang_id, tanggal, ringkasan, laporan_ids[], dibuat_pada }
export const laporan_bidang = []

export function nextId(collection) {
  return collection.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

export function findUserByNip(nip) {
  return users.find(u => u.nip === nip)
}

export function namaBidang(id) {
  return bidang.find(b => b.id === id)?.nama ?? null
}

export function sanitizeUser(user) {
  const { password, ...safe } = user
  return { ...safe, nama_bidang: namaBidang(user.bidang_id) }
}
