import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import Metric from '../components/Metric'
import Modal from '../components/Modal'
import StaffDetails from '../components/StaffDetails'
import Thumbnail from '../components/Thumbnail'
import Lightbox from '../components/Lightbox'
import RichText from '../components/RichText'
import RichTextEditor from '../components/RichTextEditor'
import PdfPreviewModal from '../components/PdfPreviewModal'
import { useToast } from '../components/ToastProvider'
import { richTextKosong } from '../utils/sanitizeHtml'
import { todayIso, formatTanggalPanjang } from '../utils/date'

export default function KabagDashboard({ page }) {
  const {
    user, staffRows, pegawaiBidang, jumlahPegawai, sentDivisionRows,
    sendDivisionReport, refreshStaffRows, refreshSentDivisionRows, errorTerakhir,
  } = useApp()
  const toast = useToast()

  const [dateFilter, setDateFilter] = useState('Semua tanggal')
  const [detail, setDetail] = useState(null)
  const [rangkuman, setRangkuman] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const [sent, setSent] = useState(false)
  const [pdfView, setPdfView] = useState(null)
  const [zoomedImage, setZoomedImage] = useState(null)
  const workspaceRef = useRef(null)

  useEffect(() => {
    refreshStaffRows()
    refreshSentDivisionRows()
  }, [refreshStaffRows, refreshSentDivisionRows])

  const tanggalTersedia = useMemo(() => [...new Set(staffRows.map(r => r.date))], [staffRows])
  const rows = dateFilter === 'Semua tanggal' ? staffRows : staffRows.filter(r => r.date === dateFilter)
  const sudahKirim = new Set(staffRows.map(r => r.nip)).size
  const totalFoto = staffRows.reduce((n, r) => n + r.photos.length, 0)
  const kosong = richTextKosong(rangkuman)

  // Kepatuhan harian: seluruh pegawai unit ini dicocokkan dengan laporan
  // bertanggal hari ini. Tidak ada baris tetap — daftarnya murni dari Supabase.
  const kepatuhan = useMemo(() => {
    const hariIni = todayIso()
    return pegawaiBidang.map(p => {
      const laporan = staffRows.filter(r => r.nip === p.nip && r.iso === hariIni)
      return { ...p, jumlah: laporan.length, sudah: laporan.length > 0, terakhir: laporan[0] ?? null }
    })
  }, [pegawaiBidang, staffRows])

  const sudahLaporHariIni = kepatuhan.filter(p => p.sudah).length

  // Server yang menentukan laporan staf mana yang tercakup — seluruh laporan
  // unit ini pada tanggal berjalan yang belum dikompilasi — lalu menguncinya.
  const kirimLaporanBidang = async () => {
    if (kosong || mengirim) return
    setMengirim(true)
    const berhasil = await sendDivisionReport(rangkuman, todayIso())
    setMengirim(false)
    if (!berhasil) {
      toast(`Gagal merekap laporan${errorTerakhir ? ': ' + errorTerakhir : ''}`, 'gagal')
      return
    }
    setRangkuman('')
    setSent(true)
    toast('Laporan berhasil direkap')
  }

  const keWorkspace = () => workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return <main className="flex-1 overflow-y-auto p-4 sm:p-7"><div className="mx-auto max-w-7xl space-y-6">

    {page === 'dashboard' && <>
      <section className="flex flex-col gap-4 rounded-xl bg-navy px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[10px] font-bold tracking-[.16em] text-gold">{(user?.nama_bidang ?? 'BIDANG').toUpperCase()} · {formatTanggalPanjang(todayIso()).toUpperCase()}</p><h2 className="mt-2 font-serif text-xl font-bold">Kendali pelaporan bidang.</h2><p className="mt-1 text-sm text-blue-100">Tinjau lampiran bukti kinerja staf, lalu tulis rangkuman laporan bidang.</p></div><button onClick={keWorkspace} className="rounded-lg bg-gold px-5 py-3 text-sm font-bold text-navy transition hover:bg-[#e1c253]">Tulis Rangkuman Laporan</button></section>
      <div className="grid gap-4 sm:grid-cols-3"><Metric label="Staf terdaftar" value={jumlahPegawai} note={user?.nama_bidang ?? 'Unit kerja Anda'} /><Metric label="Lampiran masuk" value={totalFoto} note={`dari ${staffRows.length} laporan staf`} tone="green" /><Metric label="Staf sudah melapor" value={sudahKirim} note={`dari ${jumlahPegawai} pegawai`} tone="gold" /></div>
    <div className="grid gap-6 lg:grid-cols-12">

      <section className="official-card overflow-hidden lg:col-span-7">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-navy">Daftar Laporan Pegawai</h2>
            <p className="mt-1 text-sm text-slate-500">Lampiran Bukti — klik gambar untuk memperbesar.</p>
          </div>
          <label className="text-xs font-bold text-slate-600">Filter Tanggal
            <select value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="input-official mt-1 min-w-44 py-2 text-xs">
              <option>Semua tanggal</option>
              {tanggalTersedia.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>

        <div className="lg:max-h-[70vh] lg:overflow-y-auto">
          {rows.map(r => (
            <article key={r.id} className="flex gap-4 border-b border-slate-100 px-6 py-4 transition last:border-b-0 hover:bg-slate-50">
              <Thumbnail photos={r.photos} onZoom={setZoomedImage} className="h-20 w-28" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <b className="block truncate text-sm text-navy">{r.name}</b>
                    <span className="font-mono text-[10px] text-slate-500">{r.nip}</span>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-500">{r.date}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600 [overflow-wrap:anywhere]">
                  {r.keterangan || <span className="text-slate-400">Tanpa keterangan</span>}
                </p>
                <button onClick={() => setDetail(r)} className="mt-2 text-[11px] font-bold text-navy hover:text-gold hover:underline">Lihat detail</button>
              </div>
            </article>
          ))}
          {rows.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada lampiran bukti kinerja pada rentang ini.</p>}
        </div>
      </section>

      <div className="lg:col-span-5">
        <section ref={workspaceRef} className="official-card overflow-hidden lg:sticky lg:top-6">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="font-serif text-lg font-bold text-navy">Rangkuman Laporan Bidang</h2>
            <p className="mt-1 text-sm text-slate-500">Amati lampiran bukti kinerja di sebelah kiri, lalu tuliskan rangkuman menyeluruh kegiatan bidang. Rangkuman ini menjadi isi utama dokumen PDF.</p>
          </div>
          <div className="space-y-5 p-6">
            <RichTextEditor value={rangkuman} onChange={setRangkuman} placeholder="Tuliskan capaian bidang, temuan penting, isu strategis, dan rekomendasi tindak lanjut…" />
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <p className="text-xs text-slate-500">{rows.length} laporan staf hari ini akan ikut terkunci setelah rangkuman dikirim.</p>
              <button onClick={kirimLaporanBidang} disabled={kosong || mengirim} className="w-full rounded-lg bg-gold px-5 py-3 text-sm font-bold text-navy shadow-[0_4px_12px_rgba(212,175,55,.25)] transition hover:bg-[#e1c253] disabled:opacity-45">{mengirim ? 'Mengirim…' : 'Rekap & Kirim PDF'}</button>
            </div>
          </div>
        </section>
      </div>
    </div>
    </>}

    {page === 'monitoring' && (<>
      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[.11em] text-slate-500">Total Pegawai</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-navy">{jumlahPegawai}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[.11em] text-slate-500">Sudah Lapor Hari Ini</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-forest">{sudahLaporHariIni}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[.11em] text-slate-500">Belum Lapor</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-rose-600">{jumlahPegawai - sudahLaporHariIni}</p>
        </div>
      </div>

      <section className="official-card overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-serif text-lg font-bold text-navy">Status Pelaporan Harian</h2>
          <p className="mt-1 text-sm text-slate-500">Rekap kepatuhan pelaporan pegawai unit kerja Anda.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="table-head">
                <th className="px-6 py-3">Nama Pegawai</th>
                <th className="px-4 py-3">NIP</th>
                <th className="px-4 py-3">Unit Kerja</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kepatuhan.map(p => (
                <tr key={p.id} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="px-6 py-4"><b className="text-sm text-navy">{p.nama}</b></td>
                  <td className="px-4 py-4 font-mono text-[11px] text-slate-500">{p.nip}</td>
                  <td className="px-4 py-4 text-slate-600">{p.bidang}</td>
                  <td className="px-4 py-4"><span className={`status ${p.sudah ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-100 text-slate-700'}`}><i className="h-1.5 w-1.5 rounded-full bg-current" />{p.sudah ? 'Tuntas' : 'Belum Lapor'}</span></td>
                  <td className="px-6 py-4 text-right"><button onClick={() => p.terakhir && setDetail(p.terakhir)} disabled={!p.terakhir} title={p.terakhir ? 'Lihat laporan hari ini' : 'Belum ada laporan hari ini'} className="text-xs font-bold text-navy hover:text-gold hover:underline disabled:cursor-not-allowed disabled:text-slate-300 disabled:no-underline disabled:hover:text-slate-300">Detail</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {kepatuhan.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada pegawai terdaftar pada unit kerja Anda.</p>}
        </div>
      </section>
    </>)}

    {page === 'laporan-bidang' && (
      <section className="official-card overflow-hidden"><div className="border-b border-slate-200 px-6 py-5"><h2 className="font-serif text-lg font-bold text-navy">Riwayat Laporan Bidang Terkirim</h2><p className="mt-1 text-sm text-slate-500">Laporan bidang yang telah Anda kirim kepada Bapak Sekretaris.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-sm"><thead><tr className="table-head"><th className="px-6 py-3">Dikirim</th><th className="px-4 py-3">Rangkuman laporan</th><th className="px-4 py-3">Lampiran</th><th className="px-6 py-3 text-right">Dokumen</th></tr></thead><tbody>{sentDivisionRows.map(x => <tr key={x.id} className="border-b border-slate-100 transition hover:bg-slate-50"><td className="px-6 py-4"><b className="block text-sm text-navy">{x.submitted}</b><span className="mt-0.5 block text-[10px] uppercase tracking-wider text-slate-400">Laporan bidang</span></td><td className="max-w-sm px-4 py-4 text-slate-600"><RichText html={x.summary} /></td><td className="px-4 py-4 text-xs text-slate-600">{x.detail.length} laporan staf</td><td className="px-6 py-4 text-right"><button onClick={() => setPdfView(x)} className="rounded-md border border-navy px-3 py-1.5 text-xs font-bold text-navy transition hover:bg-navy hover:text-white">Lihat PDF</button></td></tr>)}</tbody></table></div>{sentDivisionRows.length === 0 && <p className="py-10 text-center text-sm text-slate-500">Belum ada laporan bidang yang dikirim ke Bapak Sekretaris.</p>}</section>
    )}

  </div>

  {detail && <StaffDetails item={detail} onClose={() => setDetail(null)} onZoom={setZoomedImage} />}
  {pdfView && <PdfPreviewModal laporan={pdfView} onClose={() => setPdfView(null)} />}
  {sent && <Modal title="Laporan bidang berhasil dikirim" onClose={() => setSent(false)}><div className="text-center"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-2xl text-forest">✓</div><h3 className="mt-4 font-serif text-lg font-bold text-navy">PDF laporan bidang telah diteruskan</h3><p className="mt-2 text-sm text-slate-500">Bapak Sekretaris dapat membaca rangkuman dan lampiran bidang Anda pada dashboard eksekutif.</p><button onClick={() => setSent(false)} className="mt-6 w-full rounded-lg bg-navy py-2.5 text-sm font-bold text-white">Selesai</button></div></Modal>}

  {/* Lightbox dirender paling akhir agar selalu berada di atas modal lain
      meski keduanya sama-sama memakai z-50. */}
  {zoomedImage && <Lightbox foto={zoomedImage} onClose={() => setZoomedImage(null)} />}
</main>
}
