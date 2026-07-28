import { useEffect, useMemo, useState } from 'react'
import Modal from './Modal'
import { namaBerkasLaporan } from '../utils/namaBerkas'

// Pratinjau PDF laporan bidang yang dihasilkan jsPDF.
// Dipakai bersama oleh dashboard Sekretaris dan riwayat kirim Kepala Bidang.
export default function PdfPreviewModal({ laporan, onClose }) {
  const namaBerkas = useMemo(() => namaBerkasLaporan(laporan), [laporan])
  const [url, setUrl] = useState('')

  // jsPDF di-import dinamis agar ±440 kB pustaka PDF tidak ikut muat awal
  // dan baru diunduh saat pengguna benar-benar membuka dokumen.
  useEffect(() => {
    let batal = false
    let objectUrl = ''

    import('../utils/generatePDF')
      .then(({ buatLaporanBidangPDF }) => {
        if (batal) return
        objectUrl = URL.createObjectURL(buatLaporanBidangPDF(laporan).output('blob'))
        setUrl(objectUrl)
      })
      .catch(err => console.error('[SIPKH] Gagal membuat PDF laporan bidang:', err))

    // Me-revoke tidak memengaruhi tab yang sudah terlanjur memuat dokumen ini.
    return () => { batal = true; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [laporan])

  return <Modal title="View Auto-Generated PDF" onClose={onClose}><div className="overflow-hidden rounded-lg border border-slate-200"><div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600"><b className="text-navy">{namaBerkas}</b><br />Dokumen PDF kompilasi {laporan.division} dari {laporan.lead}.</div><iframe title={namaBerkas} src={url ? `${url}#view=FitH` : undefined} className="h-[420px] w-full bg-slate-100" /></div><a href={url || undefined} target="_blank" rel="noreferrer" className="mt-5 block w-full rounded-lg bg-navy py-2.5 text-center text-sm font-bold text-white transition hover:bg-navy-deep">Buka PDF Laporan A4</a></Modal>
}
