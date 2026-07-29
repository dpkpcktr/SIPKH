// Klien HTTP tipis untuk SIPKH Mock API (Express, port 4000).

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:4000/api'

async function request(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Tidak dapat terhubung ke server SIPKH. Pastikan backend berjalan di port 4000.')
  }

  const payload = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(payload.message || `Permintaan gagal (${res.status}).`)
  return payload
}

export const api = {
  login: (nip, password) => request('/auth/login', { method: 'POST', body: { nip, password } }),

  kirimLaporanPegawai: (body) => request('/laporan/pegawai', { method: 'POST', body }),
  riwayatPegawai: (nip) => request(`/laporan/pegawai/${encodeURIComponent(nip)}`),
  perbaruiLaporanPegawai: (id, body) => request(`/laporan/pegawai/${id}`, { method: 'PUT', body }),
  // Keduanya ditolak server (409) bila laporan sudah dikompilasi Kepala Bidang.
  hapusLaporanPegawai: (id, body) => request(`/laporan/pegawai/${id}`, { method: 'DELETE', body }),

  daftarBidang: () => request('/bidang'),

  // Seluruh lampiran bukti kinerja staf pada satu bidang (tanpa konsep antrean/status).
  stafBidang: (bidangId) => request(`/laporan/bidang/${bidangId}/staf`),
  compileBidang: (body) => request('/laporan/bidang/compile', { method: 'POST', body }),
  // Riwayat laporan bidang yang sudah dikirim Kabag ke Sekretaris.
  laporanBidangTerkirim: (bidangId) => request(`/laporan/bidang?bidang_id=${bidangId}`),

  laporanSekretaris: () => request('/laporan/sekretaris'),
}
