export const BUCKET = 'lampiran_kinerja'

export const DOMAIN_EMAIL = '@sipkh.com'

export const emailDariNip = (nip) => `${String(nip ?? '').trim()}${DOMAIN_EMAIL}`

export const DAFTAR_BIDANG = [
  'Sub Bagian Umum',
  'Sub Bagian Program dan Keuangan',
  'Bidang Penataan Ruang dan Pertanahan',
  'Bidang Penataan Bangunan dan Lingkungan',
  'Bidang Perumahan, Kawasan Permukiman dan Bangunan Pemerintah (PKPBP)',
]

export const TABEL = {
  profil: 'profiles',
  laporanPegawai: 'laporan_pegawai',
  laporanBidang: 'laporan_bidang',
}

export const KOLOM = {
  profil: {
    id: 'id',
    role: 'role',
    bidang: 'bidang',
    nama: 'nama_lengkap',
    nip: 'nip',
  },
  laporanPegawai: {
    id: 'id',
    pegawai: 'pegawai_id',
    tanggal: 'tanggal',
    deskripsi: 'deskripsi',
    lampiran: 'lampiran_urls',
    terkompilasi: 'is_compiled',
    dibuat: 'created_at',
  },
  laporanBidang: {
    id: 'id',
    kabag: 'kabag_id',
    bidang: 'bidang',
    tanggal: 'tanggal',
    rangkuman: 'rangkuman_teks',
    dibuat: 'created_at',
  },
}

export const PERAN = {
  pegawai: 'pegawai',
  kabag: 'kabag',
  sekretaris: 'sekretaris',
  admin: 'admin',
}

export const LABEL_PERAN = {
  pegawai: 'Pegawai',
  kabag: 'Kepala Bidang',
  sekretaris: 'Sekretaris',
  admin: 'Administrator',
}
