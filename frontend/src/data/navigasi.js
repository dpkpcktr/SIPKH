// Konfigurasi navigasi sidebar per peran. Bukan data laporan — seluruh isi
// dashboard selalu diambil dari Supabase.
export const menu = {
  pegawai: [['dashboard', 'Dashboard'], ['submit', 'Laporan Harian'], ['history', 'Riwayat Laporan']],
  kabag: [['dashboard', 'Dashboard Bidang'], ['monitoring', 'Monitoring Pegawai'], ['laporan-bidang', 'Laporan Bidang']],
  sek: [['dashboard', 'Ringkasan Eksekutif'], ['reports', 'Laporan Bidang'], ['statistics', 'Statistik'], ['management', 'Manajemen']],
  admin: [['dashboard', 'Manajemen Pegawai']],
}

// Teks sementara pada kartu profil selagi baris profiles belum termuat.
// Sengaja generik — nama dan unit kerja hanya boleh berasal dari akun yang login.
export const profilCadangan = {
  pegawai: ['Memuat data…', 'Pegawai'],
  kabag: ['Memuat data…', 'Kepala Bidang'],
  sek: ['Memuat data…', 'Sekretaris Dinas'],
  admin: ['Memuat data…', 'Administrator Sistem'],
}

/** Peran pada Supabase ('sekretaris') → kunci yang dipakai UI ('sek'). */
export function roleKey(user) {
  if (!user) return null
  return user.role === 'sekretaris' ? 'sek' : user.role
}
