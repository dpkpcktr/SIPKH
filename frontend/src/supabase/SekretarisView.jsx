import { useEffect, useMemo, useState } from 'react'
import supabase from '../supabaseClient'
import { KOLOM, TABEL } from './skema'
import { formatTanggal } from './format'

const P = KOLOM.profil
const LB = KOLOM.laporanBidang

export default function SekretarisView() {
  const [laporan, setLaporan] = useState([])
  const [kabag, setKabag] = useState({})
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')

  useEffect(() => {
    let batal = false

    const muat = async () => {
      const { data, error: gagal } = await supabase
        .from(TABEL.laporanBidang)
        .select('*')
        .order(LB.tanggal, { ascending: false })

      if (batal) return
      if (gagal) {
        setError(gagal.message)
        setMemuat(false)
        return
      }

      setLaporan(data ?? [])

      const ids = [...new Set((data ?? []).map(l => l[LB.kabag]).filter(Boolean))]
      if (ids.length) {
        const { data: profil } = await supabase.from(TABEL.profil).select('*').in(P.id, ids)
        if (!batal) setKabag(Object.fromEntries((profil ?? []).map(p => [p[P.id], p])))
      }
      if (!batal) setMemuat(false)
    }

    muat()
    return () => { batal = true }
  }, [])

  const tampil = useMemo(() => {
    const kunci = filter.trim().toLowerCase()
    if (!kunci) return laporan
    return laporan.filter(l => String(l[LB.bidang] ?? '').toLowerCase().includes(kunci))
  }, [laporan, filter])

  const jumlahBidang = useMemo(
    () => new Set(laporan.map(l => l[LB.bidang]).filter(Boolean)).size,
    [laporan],
  )

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="official-card border-t-[3px] border-t-navy p-4 text-navy">
          <p className="text-[10px] font-bold uppercase tracking-[.11em] text-slate-500">Total Rangkuman Bidang</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{laporan.length}</p>
        </div>
        <div className="official-card border-t-[3px] border-t-forest p-4 text-forest">
          <p className="text-[10px] font-bold uppercase tracking-[.11em] text-slate-500">Bidang Aktif</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{jumlahBidang}</p>
        </div>
      </div>

      <section className="official-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-navy">Rangkuman Seluruh Bidang</h2>
            <p className="mt-1 text-sm text-slate-500">Laporan terkompilasi dari setiap Kepala Bidang.</p>
          </div>
          <input
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="input-official max-w-xs"
            placeholder="Filter nama bidang…"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-6 py-3">Bidang</th>
                <th className="px-4 py-3">Kepala Bidang</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Rangkuman</th>
              </tr>
            </thead>
            <tbody>
              {tampil.map(baris => (
                <tr key={baris[LB.id]} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="px-6 py-4"><b className="text-navy">{baris[LB.bidang] ?? '—'}</b></td>
                  <td className="px-4 py-4 text-slate-600">{kabag[baris[LB.kabag]]?.[P.nama] ?? '—'}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">{formatTanggal(baris[LB.tanggal])}</td>
                  <td className="max-w-lg whitespace-pre-wrap px-4 py-4 text-slate-700 [overflow-wrap:anywhere]">{baris[LB.rangkuman]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {error && <p className="px-6 py-4 text-xs font-semibold text-rose-700">{error}</p>}
        {!memuat && !error && tampil.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada rangkuman bidang yang masuk.</p>}
        {memuat && <p className="py-10 text-center text-sm text-slate-500">Memuat…</p>}
      </section>
    </>
  )
}
