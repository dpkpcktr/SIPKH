import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useToast } from '../components/ToastProvider'
import Metric from '../components/Metric'
import { DAFTAR_BIDANG, DOMAIN_EMAIL, KOLOM, LABEL_PERAN, PERAN } from '../supabase/skema'
import { formatTanggalPanjang, todayIso } from '../utils/date'

const P = KOLOM.profil

const KOSONG = { password: '', nip: '', nama: '', role: PERAN.pegawai, bidang: '' }

const SEMUA_BIDANG = ''
const PER_HALAMAN = 10

const NADA_PERAN = {
  [PERAN.admin]: 'border-slate-200 bg-slate-100 text-slate-700',
  [PERAN.sekretaris]: 'border-amber-200 bg-amber-50 text-amber-800',
  [PERAN.kabag]: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  [PERAN.pegawai]: 'border-slate-200 bg-slate-50 text-slate-600',
}

export default function AdminDashboard({ page }) {
  const { user, daftarPengguna, tambahPegawai, hapusPengguna, refreshDaftarPengguna, errorTerakhir } = useApp()
  const toast = useToast()
  const [form, setForm] = useState(KOSONG)
  const [menyimpan, setMenyimpan] = useState(false)
  const [filterBidang, setFilterBidang] = useState(SEMUA_BIDANG)
  const [halaman, setHalaman] = useState(1)
  const [menghapus, setMenghapus] = useState(null)

  useEffect(() => { refreshDaftarPengguna() }, [refreshDaftarPengguna])

  const ubah = (kunci) => (e) => setForm(prev => ({ ...prev, [kunci]: e.target.value }))

  // Rekap sengaja dihitung dari seluruh pengguna, bukan hasil filter, supaya
  // angkanya tetap menggambarkan keadaan sistem secara utuh.
  const rekap = useMemo(() => ({
    total: daftarPengguna.length,
    pegawai: daftarPengguna.filter(p => p[P.role] === PERAN.pegawai).length,
    bidang: new Set(daftarPengguna.map(p => p[P.bidang]).filter(Boolean)).size,
  }), [daftarPengguna])

  const tersaring = useMemo(
    () => (filterBidang === SEMUA_BIDANG
      ? daftarPengguna
      : daftarPengguna.filter(p => p[P.bidang] === filterBidang)),
    [daftarPengguna, filterBidang],
  )

  const totalHalaman = Math.max(1, Math.ceil(tersaring.length / PER_HALAMAN))

  // Menjaga halaman tetap valid ketika jumlah baris menyusut — misalnya setelah
  // penghapusan mengosongkan halaman terakhir.
  useEffect(() => { setHalaman(h => Math.min(h, totalHalaman)) }, [totalHalaman])

  const mulai = (halaman - 1) * PER_HALAMAN
  const halamanIni = tersaring.slice(mulai, mulai + PER_HALAMAN)

  const gantiFilter = (e) => { setFilterBidang(e.target.value); setHalaman(1) }

  const lengkap = form.password && form.nip && form.nama && form.bidang

  const simpan = async (e) => {
    e.preventDefault()
    if (!lengkap || menyimpan) return
    setMenyimpan(true)
    const hasil = await tambahPegawai(form)
    setMenyimpan(false)

    if (!hasil.berhasil) {
      toast(`Gagal menambah pegawai: ${hasil.pesan || errorTerakhir || 'penyebab tidak diketahui'}`, 'gagal')
      return
    }

    setForm(KOSONG)
    toast('Pegawai berhasil ditambahkan')
    if (hasil.perluKonfirmasi) {
      toast('Akun baru masih menunggu konfirmasi email sebelum dapat login', 'gagal')
    }
  }

  const hapus = async (p) => {
    const nama = p[P.nama] || p[P.nip] || 'pengguna ini'
    if (!window.confirm(`Hapus ${nama} dari daftar pengguna?\n\nBaris profil akan dihapus permanen dan tindakan ini tidak dapat dibatalkan.`)) return

    setMenghapus(p[P.id])
    const berhasil = await hapusPengguna(p[P.id])
    setMenghapus(null)

    if (berhasil) toast('Pengguna berhasil dihapus')
    else toast(`Gagal menghapus pengguna${errorTerakhir ? ': ' + errorTerakhir : ''}`, 'gagal')
  }

  return <main className="flex-1 overflow-y-auto p-4 sm:p-7"><div className="mx-auto max-w-6xl space-y-6">

    {page === 'dashboard' && <>
      <section className="relative overflow-hidden rounded-xl bg-navy px-6 py-7 text-white"><div className="absolute -right-12 -top-16 h-52 w-52 rounded-full border-[28px] border-gold/10" /><div className="relative"><p className="text-[10px] font-bold tracking-[.16em] text-gold">MANAJEMEN PENGGUNA · {formatTanggalPanjang(todayIso()).toUpperCase()}</p><h2 className="mt-2 font-serif text-2xl font-bold">Kelola akun pengguna SIPKH.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">Tambahkan akun pegawai baru dan tinjau seluruh pengguna yang terdaftar pada sistem.</p></div></section>
      <div className="grid gap-4 sm:grid-cols-3"><Metric label="Total pengguna" value={rekap.total} note={`terdaftar di ${user?.nama_bidang ? 'sistem' : 'sistem'}`} /><Metric label="Pegawai" value={rekap.pegawai} note="berperan pegawai" tone="green" /><Metric label="Unit kerja" value={rekap.bidang} note="bidang berbeda" tone="gold" /></div>
    </>}

    <section className="official-card overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-serif text-lg font-bold text-navy">Daftar Pengguna</h2>
          <p className="mt-1 text-sm text-slate-500">Seluruh akun yang terdaftar pada tabel profiles.</p>
        </div>
        <label className="text-xs font-bold text-slate-600">Filter Unit Kerja
          <select value={filterBidang} onChange={gantiFilter} className="input-official mt-1 min-w-56 py-2 text-xs [color-scheme:light]">
            <option value={SEMUA_BIDANG} className="bg-white text-slate-800">Semua Bidang</option>
            {DAFTAR_BIDANG.map(b => <option key={b} value={b} className="bg-white text-slate-800">{b}</option>)}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="table-head">
              <th className="px-6 py-3">Nama Lengkap</th>
              <th className="px-4 py-3">NIP</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-6 py-3">Unit Kerja</th>
              <th className="px-6 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {halamanIni.map(p => {
              const diriSendiri = p[P.id] === user?.id
              const sedangHapus = menghapus === p[P.id]
              return (
                <tr key={p[P.id]} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="px-6 py-4"><b className="text-sm text-navy">{p[P.nama] || '—'}</b></td>
                  <td className="px-4 py-4 font-mono text-[11px] text-slate-500">{p[P.nip] || '—'}</td>
                  <td className="px-4 py-4"><span className={`status ${NADA_PERAN[p[P.role]] ?? NADA_PERAN[PERAN.pegawai]}`}><i className="h-1.5 w-1.5 rounded-full bg-current" />{LABEL_PERAN[p[P.role]] ?? p[P.role]}</span></td>
                  <td className="px-6 py-4 text-slate-600">{p[P.bidang] || '—'}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    {diriSendiri
                      ? <span className="text-[10px] uppercase tracking-wider text-slate-400">Akun Anda</span>
                      : <button onClick={() => hapus(p)} disabled={sedangHapus} title={`Hapus ${p[P.nama] || p[P.nip] || 'pengguna'}`} className="text-xs font-bold text-rose-600 transition hover:text-rose-700 hover:underline disabled:cursor-not-allowed disabled:text-slate-300 disabled:no-underline disabled:hover:text-slate-300">{sedangHapus ? 'Menghapus…' : 'Hapus'}</button>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {tersaring.length === 0 && <p className="py-10 text-center text-sm text-slate-500">{filterBidang === SEMUA_BIDANG ? 'Belum ada pengguna terdaftar.' : 'Tidak ada pengguna pada unit kerja ini.'}</p>}

      {tersaring.length > 0 && (
        <div className="flex flex-col items-center gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">Menampilkan {mulai + 1}–{mulai + halamanIni.length} dari {tersaring.length} pengguna</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setHalaman(h => Math.max(1, h - 1))} disabled={halaman <= 1} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-bold text-navy transition hover:border-navy hover:bg-slate-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent">Sebelumnya</button>
            <span className="text-xs font-bold tabular-nums text-navy">Halaman {halaman} / {totalHalaman}</span>
            <button onClick={() => setHalaman(h => Math.min(totalHalaman, h + 1))} disabled={halaman >= totalHalaman} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-bold text-navy transition hover:border-navy hover:bg-slate-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent">Berikutnya</button>
          </div>
        </div>
      )}
    </section>

    <section className="official-card overflow-hidden">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="font-serif text-lg font-bold text-navy">Tambah Pegawai Baru</h2>
        <p className="mt-1 text-sm text-slate-500">Akun dibuat melalui Supabase Auth, lalu datanya dicatat pada tabel profiles.</p>
      </div>

      <form onSubmit={simpan} className="space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">NIP</span>
            <input value={form.nip} onChange={ubah('nip')} className="input-official" placeholder="18 digit NIP" required />
            <span className="mt-1 block text-[11px] text-slate-500">Akun login dibentuk otomatis: {(form.nip || 'NIP') + DOMAIN_EMAIL}</span>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Password</span>
            <input type="password" value={form.password} onChange={ubah('password')} className="input-official" placeholder="Minimal 6 karakter" minLength={6} required />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Nama Lengkap</span>
            <input value={form.nama} onChange={ubah('nama')} className="input-official" placeholder="Nama beserta gelar" required />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Peran</span>
            <select value={form.role} onChange={ubah('role')} className="input-official [color-scheme:light]">
              <option value={PERAN.pegawai}>{LABEL_PERAN[PERAN.pegawai]}</option>
              <option value={PERAN.kabag}>{LABEL_PERAN[PERAN.kabag]}</option>
              <option value={PERAN.sekretaris}>{LABEL_PERAN[PERAN.sekretaris]}</option>
              <option value={PERAN.admin}>{LABEL_PERAN[PERAN.admin]}</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Unit Kerja</span>
            <select value={form.bidang} onChange={ubah('bidang')} className="input-official [color-scheme:light]" required>
              <option value="" className="bg-white text-slate-800">Pilih unit kerja…</option>
              {DAFTAR_BIDANG.map(b => <option key={b} value={b} className="bg-white text-slate-800">{b}</option>)}
            </select>
          </label>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Akun baru langsung dapat digunakan setelah proses konfirmasi email selesai.</p>
          <button type="submit" disabled={!lengkap || menyimpan} className="rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white shadow-[0_4px_12px_rgba(26,54,93,.2)] transition hover:bg-navy-deep disabled:opacity-45">
            {menyimpan ? 'Menyimpan…' : 'Tambah Pegawai'}
          </button>
        </div>
      </form>
    </section>

  </div></main>
}
