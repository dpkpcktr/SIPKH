import { useCallback, useEffect, useMemo, useState } from 'react'
import supabase from '../supabaseClient'
import { KOLOM, PERAN, TABEL } from './skema'
import { formatTanggal, tanggalHariIni } from './format'

const P = KOLOM.profil
const LP = KOLOM.laporanPegawai
const LB = KOLOM.laporanBidang

export default function KabagView({ profil }) {
  const bidang = profil[P.bidang]
  const [laporan, setLaporan] = useState([])
  const [pegawai, setPegawai] = useState({})
  const [memuat, setMemuat] = useState(true)
  const [tanggal, setTanggal] = useState(tanggalHariIni)
  const [rangkuman, setRangkuman] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const [pesan, setPesan] = useState(null)
  const [terkirim, setTerkirim] = useState([])

  const muat = useCallback(async () => {
    setMemuat(true)
    const { data: anggota, error: gagalProfil } = await supabase
      .from(TABEL.profil)
      .select('*')
      .eq(P.bidang, bidang)
      .eq(P.role, PERAN.pegawai)

    if (gagalProfil) {
      setPesan({ jenis: 'gagal', teks: gagalProfil.message })
      setMemuat(false)
      return
    }

    const peta = Object.fromEntries((anggota ?? []).map(a => [a[P.id], a]))
    setPegawai(peta)

    const ids = Object.keys(peta)
    if (ids.length) {
      const { data, error } = await supabase
        .from(TABEL.laporanPegawai)
        .select('*')
        .in(LP.pegawai, ids)
        .order(LP.tanggal, { ascending: false })
      if (error) setPesan({ jenis: 'gagal', teks: error.message })
      else setLaporan(data ?? [])
    } else {
      setLaporan([])
    }

    const { data: riwayat } = await supabase
      .from(TABEL.laporanBidang)
      .select('*')
      .eq(LB.bidang, bidang)
      .order(LB.tanggal, { ascending: false })
    setTerkirim(riwayat ?? [])
    setMemuat(false)
  }, [bidang])

  useEffect(() => { muat() }, [muat])

  const laporanTanggalIni = useMemo(
    () => laporan.filter(l => String(l[LP.tanggal]).slice(0, 10) === tanggal),
    [laporan, tanggal],
  )

  const kirim = async (e) => {
    e.preventDefault()
    if (!rangkuman.trim() || mengirim) return
    setMengirim(true)
    setPesan(null)
    const { error } = await supabase.from(TABEL.laporanBidang).insert({
      [LB.kabag]: profil[P.id],
      [LB.bidang]: bidang,
      [LB.tanggal]: tanggal,
      [LB.rangkuman]: rangkuman.trim(),
    })
    if (error) setPesan({ jenis: 'gagal', teks: error.message })
    else {
      setPesan({ jenis: 'sukses', teks: 'Rangkuman bidang berhasil dikirim.' })
      setRangkuman('')
      await muat()
    }
    setMengirim(false)
  }

  return (
    <>
      <section className="official-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-serif text-lg font-bold text-navy">Laporan Pegawai · {bidang || '—'}</h2>
          <p className="mt-1 text-sm text-slate-500">Seluruh laporan harian pegawai pada unit kerja Anda.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-6 py-3">Pegawai / NIP</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Deskripsi</th>
                <th className="px-6 py-3 text-right">Lampiran</th>
              </tr>
            </thead>
            <tbody>
              {laporan.map(baris => {
                const staf = pegawai[baris[LP.pegawai]]
                return (
                  <tr key={baris[LP.id]} className="border-b border-slate-100 transition hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <b className="block text-sm text-navy">{staf?.[P.nama] ?? 'Tidak diketahui'}</b>
                      <span className="font-mono text-[10px] text-slate-500">{staf?.[P.nip] ?? '—'}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">{formatTanggal(baris[LP.tanggal])}</td>
                    <td className="max-w-sm whitespace-pre-wrap px-4 py-4 text-slate-600 [overflow-wrap:anywhere]">{baris[LP.deskripsi]}</td>
                    <td className="px-6 py-4 text-right">
                      {baris[LP.lampiran]
                        ? <a href={baris[LP.lampiran]} target="_blank" rel="noreferrer" className="text-xs font-bold text-navy hover:text-gold hover:underline">Lihat</a>
                        : <span className="text-xs text-slate-400">—</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {!memuat && laporan.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada laporan dari pegawai unit ini.</p>}
        {memuat && <p className="py-10 text-center text-sm text-slate-500">Memuat…</p>}
      </section>

      <section className="official-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-serif text-lg font-bold text-navy">Rangkuman Laporan Bidang</h2>
          <p className="mt-1 text-sm text-slate-500">Tinjau laporan di atas, lalu susun rangkuman untuk Sekretaris.</p>
        </div>
        <form onSubmit={kirim} className="space-y-5 p-6">
          <label className="block max-w-xs">
            <span className="mb-2 block text-xs font-bold text-slate-700">Tanggal</span>
            <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} className="input-official" required />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Rangkuman</span>
            <textarea
              value={rangkuman}
              onChange={e => setRangkuman(e.target.value)}
              className="input-official min-h-40 resize-none"
              placeholder="Tuliskan capaian bidang, isu strategis, dan rekomendasi tindak lanjut…"
              required
            />
          </label>

          {pesan && (
            <p className={`rounded-lg px-4 py-3 text-xs font-semibold ${pesan.jenis === 'sukses' ? 'bg-emerald-50 text-forest' : 'bg-rose-50 text-rose-700'}`}>
              {pesan.teks}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">{laporanTanggalIni.length} laporan pegawai pada tanggal terpilih.</p>
            <button
              type="submit"
              disabled={mengirim || !rangkuman.trim()}
              className="rounded-lg bg-gold px-5 py-3 text-sm font-bold text-navy shadow-[0_4px_12px_rgba(212,175,55,.25)] transition hover:bg-[#e1c253] disabled:opacity-45"
            >
              {mengirim ? 'Mengirim…' : 'Kirim Rangkuman'}
            </button>
          </div>
        </form>
      </section>

      <section className="official-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-serif text-lg font-bold text-navy">Rangkuman Terkirim</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-6 py-3">Tanggal</th>
                <th className="px-4 py-3">Rangkuman</th>
              </tr>
            </thead>
            <tbody>
              {terkirim.map(baris => (
                <tr key={baris[LB.id]} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">{formatTanggal(baris[LB.tanggal])}</td>
                  <td className="max-w-lg whitespace-pre-wrap px-4 py-4 text-slate-700 [overflow-wrap:anywhere]">{baris[LB.rangkuman]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {terkirim.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada rangkuman yang dikirim.</p>}
      </section>
    </>
  )
}
