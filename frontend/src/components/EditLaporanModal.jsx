import { useRef, useState } from 'react'
import Modal from './Modal'
import Lightbox from './Lightbox'
import { useToast } from './ToastProvider'
import { bacaFotoSebagaiBase64, formatUkuran, MAKS_FOTO, ALASAN_TERLALU_BESAR } from '../utils/gambar'

// Penyuntingan laporan yang belum dikompilasi Kepala Bidang.
export default function EditLaporanModal({ laporan, onClose, onSave }) {
  const toast = useToast()
  const [keterangan, setKeterangan] = useState(laporan.keterangan ?? '')
  const [photos, setPhotos] = useState(laporan.photos ?? [])
  const [errorUnggah, setErrorUnggah] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const [zoomedImage, setZoomedImage] = useState(null)
  const uploadRef = useRef(null)

  const penuh = photos.length >= MAKS_FOTO

  const pilihFoto = async (e) => {
    setErrorUnggah('')
    const sisa = MAKS_FOTO - photos.length
    if (sisa <= 0) { e.target.value = ''; return }

    const { diterima, ditolak, berlebih } = await bacaFotoSebagaiBase64(e.target.files, sisa)
    if (diterima.length) setPhotos(prev => [...prev, ...diterima].slice(0, MAKS_FOTO))

    const pesan = []
    const kebesaran = ditolak.filter(d => d.alasan === ALASAN_TERLALU_BESAR)
    if (kebesaran.length) pesan.push(`Ukuran lampiran maksimal 10 MB. Ditolak: ${kebesaran.map(d => `${d.nama} (${formatUkuran(d.ukuran)})`).join(', ')}`)
    if (berlebih > 0) pesan.push(`Maksimal ${MAKS_FOTO} lampiran; ${berlebih} berkas terakhir diabaikan.`)

    const gabungan = pesan.join(' ')
    setErrorUnggah(gabungan)
    if (gabungan) toast(gabungan, 'gagal')
    e.target.value = ''
  }

  const hapusFoto = (indeks) => setPhotos(prev => prev.filter((_, i) => i !== indeks))

  const simpan = async () => {
    if (!photos.length || menyimpan) return
    setMenyimpan(true)
    const berhasil = await onSave({ id: laporan.id, keterangan, photos })
    setMenyimpan(false)
    if (berhasil) onClose()
  }

  return <Modal title="Edit Lampiran Bukti Kinerja" onClose={onClose}><p className="text-xs font-bold tracking-wider text-gold">{(laporan.date ?? '').toUpperCase()}</p><p className="mt-2 text-sm text-slate-500">Laporan belum dikompilasi Kepala Bidang, sehingga isinya masih dapat diperbaiki.</p><div className="mt-5"><p className="mb-2 text-xs font-bold text-slate-700">Lampiran bukti kinerja</p>{photos.length > 0 && <div className="mb-3 grid grid-cols-2 gap-4 md:grid-cols-4">{photos.map((foto, i) => <div key={`${foto.nama}-${i}`} className="relative"><img src={foto.data} alt={foto.nama} title={`${foto.nama} — klik untuk memperbesar`} onClick={() => setZoomedImage(foto)} className="h-24 w-full cursor-pointer rounded-md border border-slate-200 object-cover shadow-sm transition hover:opacity-80" /><button type="button" onClick={(e) => { e.stopPropagation(); hapusFoto(i) }} title="Hapus lampiran" aria-label={`Hapus ${foto.nama}`} className="absolute -right-2 -top-2 cursor-pointer rounded-full bg-rose-500 p-1 text-white shadow-md transition hover:bg-rose-600"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-3.5 w-3.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg></button></div>)}</div>}<button onClick={() => uploadRef.current?.click()} disabled={penuh} className="w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-center text-xs font-bold text-navy transition hover:border-navy hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-slate-300 disabled:hover:bg-slate-50">{penuh ? `Batas ${MAKS_FOTO} lampiran tercapai` : 'Tambah lampiran'}</button><input ref={uploadRef} type="file" accept="image/*" multiple className="hidden" onChange={pilihFoto} /><p className="mt-1 text-[11px] text-slate-500">(Maks. {MAKS_FOTO} lampiran, masing-masing 10 MB. Format: JPG, PNG)</p>{errorUnggah && <p className="mt-2 text-xs font-semibold text-rose-600">{errorUnggah}</p>}{photos.length === 0 && <p className="mt-2 text-xs text-rose-600">Minimal satu lampiran diperlukan.</p>}</div><label className="mt-5 block"><span className="mb-2 block text-xs font-bold text-slate-700">Keterangan/Catatan <span className="font-normal text-slate-400">(Opsional)</span></span><textarea value={keterangan} onChange={e => setKeterangan(e.target.value)} className="input-official min-h-24 resize-none" placeholder="Tambahkan konteks singkat untuk lampiran di atas — kegiatan, kendala, atau tindak lanjut…" /></label><div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between"><button onClick={onClose} className="text-xs font-bold text-slate-500 hover:text-navy">Batal</button><button onClick={simpan} disabled={!photos.length || menyimpan} className="rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white shadow-[0_4px_12px_rgba(26,54,93,.2)] transition hover:bg-navy-deep disabled:opacity-45">{menyimpan ? 'Menyimpan…' : 'Simpan Perubahan'}</button></div>{zoomedImage && <Lightbox foto={zoomedImage} onClose={() => setZoomedImage(null)} />}</Modal>
}
