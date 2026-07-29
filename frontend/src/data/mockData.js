export const menu = {
  pegawai: [['dashboard', 'Dashboard'], ['submit', 'Laporan Harian'], ['history', 'Riwayat Laporan']],
  kabag: [['dashboard', 'Dashboard Bidang'], ['monitoring', 'Monitoring Pegawai'], ['laporan-bidang', 'Laporan Bidang']],
  sek: [['dashboard', 'Ringkasan Eksekutif'], ['reports', 'Laporan Bidang'], ['statistics', 'Statistik'], ['management', 'Manajemen']],
  admin: [['dashboard', 'Manajemen Pegawai']],
}

// Cadangan tampilan sidebar saat data user belum termuat.
// Jabatan sengaja tanpa nama unit — nama unit selalu diambil dari akun yang
// login (user.nama_bidang), supaya tidak ada nama bidang yang di-hardcode di UI.
export const profile = {
  pegawai: ['Irma Suryani, S.Sos.', 'Staf Pelaksana', 'IS'],
  kabag: ['Ir. Hj. Suhartini, M.T.', 'Kepala Unit Kerja', 'SH'],
  sek: ['Drs. Bambang Setiawan, M.Si.', 'Sekretaris Dinas', 'BS'],
  admin: ['Administrator', 'Administrator Sistem', 'AD'],
}

// Kredensial akun demo — cocok dengan users[] pada backend/data/mockData.js.
// Dipakai oleh pemilih peran di layar login untuk melakukan login sungguhan.
export const demoCredentials = {
  pegawai: { nip: '198604122010012011', password: 'pegawai123' },
  kabag: { nip: '197305181998032005', password: 'kabag123' },
  sek: { nip: '196811121994031006', password: 'sekretaris123' },
}

/** Peran backend ('sekretaris') → kunci yang dipakai UI ('sek'). */
export function roleKey(user) {
  if (!user) return null
  return user.role === 'sekretaris' ? 'sek' : user.role
}
