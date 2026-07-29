import { useCallback, useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import { BUCKET, KOLOM, TABEL } from './skema'
import { formatTanggal, namaBerkasAman, tanggalHariIni } from './format'

const K = KOLOM.laporanPegawai

export default function PegawaiView({ profil }) {
  const [tanggal, setTanggal] = useState(tanggalHariIni)
  const [deskripsi, setDeskripsi] = useState('')
  const [berkas, setBerkas] = useState(null)
  const [mengirim, setMengirim] = useState(false)
  const [pesan, setPesan] = useState(null)
  const [riwayat, setRiwayat] = useState([])
  const [memuat, setMemuat] = useState(true)

  const muatRiwayat = useCallback(async () => {
    setMemuat(true)
    const { data, error } = await supabase
      .from(TABEL.laporanPegawai)
      .select('*')
      .eq(K.pegawai, profil[KOLOM.profil.id])
      .order(K.tanggal, { ascending: false })
    if (error) setPesan({ jenis: 'gagal', teks: error.message })
    else setRiwayat(data ?? [])
    setMemuat(false)
  }, [profil])

  useEffect(() => { muatRiwayat() }, [muatRiwayat])

  const unggahLampiran = async () => {
    if (!berkas) return null
    const jalur = `${profil[KOLOM.profil.id]}/${Date.now()}-${namaBerkasAman(berkas.name)}`
    const { error } = await supabase.storage.from(BUCKET).upload(jalur, berkas, { upsert: false })
    if (error) throw new Error(`Gagal mengunggah lampiran: ${error.message}`)
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(jalur)
    return data.publicUrl
  }

  const kirim = async (e) => {
    e.preventDefault()
    if (!tanggal || !deskripsi.trim() || mengirim) return
    setMengirim(true)
    setPesan(null)
    try {
      const lampiranUrl = await unggahLampiran()
      const { error } = await supabase.from(TABEL.laporanPegawai).insert({
        [K.pegawai]: profil[KOLOM.profil.id],
        [K.tanggal]: tanggal,
        [K.deskripsi]: deskripsi.trim(),
        [K.lampiran]: lampiranUrl,
      })
      if (error) throw new Error(error.message)
      setPesan({ jenis: 'sukses', teks: 'Laporan harian berhasil dikirim.' })
      setDeskripsi('')
      setBerkas(null)
      e.target.reset()
      setTanggal(tanggalHariIni())
      await muatRiwayat()
    } catch (err) {
      setPesan({ jenis: 'gagal', teks: err.message })
    }
    setMengirim(false)
  }

  return (
    <>
      <section className="official-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-serif text-lg font-bold text-navy">Laporan Kinerja Harian</h2>
          <p className="mt-1 text-sm text-slate-500">Isi uraian kegiatan dan lampirkan bukti pendukung.</p>
        </div>

        <form onSubmit={kirim} className="space-y-5 p-6">
          <label className="block max-w-xs">
            <span className="mb-2 block text-xs font-bold text-slate-700">Tanggal</span>
            <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} className="input-official" required />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">Deskripsi Kegiatan</span>
            <textarea
              value={deskripsi}
              onChange={e => setDeskripsi(e.target.value)}
              className="input-official min-h-32 resize-none"
              placeholder="Tuliskan kegiatan, hasil yang dicapai, dan tindak lanjut…"
              required
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-bold text-slate-700">
              Lampiran <span className="font-normal text-slate-400">(opsional)</span>
            </span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={e => setBerkas(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-navy file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white hover:file:bg-navy-deep"
            />
            {berkas && <p className="mt-2 text-xs text-forest">✓ {berkas.name}</p>}
          </label>

          {pesan && (
            <p className={`rounded-lg px-4 py-3 text-xs font-semibold ${pesan.jenis === 'sukses' ? 'bg-emerald-50 text-forest' : 'bg-rose-50 text-rose-700'}`}>
              {pesan.teks}
            </p>
          )}

          <div className="border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={mengirim || !deskripsi.trim()}
              className="rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white shadow-[0_4px_12px_rgba(26,54,93,.2)] transition hover:bg-navy-deep disabled:opacity-45"
            >
              {mengirim ? 'Mengirim…' : 'Kirim Laporan'}
            </button>
          </div>
        </form>
      </section>

      <section className="official-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-serif text-lg font-bold text-navy">Riwayat Laporan Saya</h2>
          <p className="mt-1 text-sm text-slate-500">Seluruh laporan harian yang telah Anda kirimkan.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-6 py-3">Tanggal</th>
                <th className="px-4 py-3">Deskripsi</th>
                <th className="px-6 py-3 text-right">Lampiran</th>
              </tr>
            </thead>
            <tbody>
              {riwayat.map(baris => (
                <tr key={baris[K.id]} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">{formatTanggal(baris[K.tanggal])}</td>
                  <td className="max-w-md whitespace-pre-wrap px-4 py-4 text-slate-700 [overflow-wrap:anywhere]">{baris[K.deskripsi]}</td>
                  <td className="px-6 py-4 text-right">
                    {baris[K.lampiran]
                      ? <a href={baris[K.lampiran]} target="_blank" rel="noreferrer" className="text-xs font-bold text-navy hover:text-gold hover:underline">Lihat</a>
                      : <span className="text-xs text-slate-400">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!memuat && riwayat.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada laporan yang dikirim.</p>}
        {memuat && <p className="py-10 text-center text-sm text-slate-500">Memuat…</p>}
      </section>
    </>
  )
}
