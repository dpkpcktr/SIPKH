import IkonPerbesar from './IkonPerbesar'

// Pratinjau ringkas lampiran bukti kinerja: satu gambar utama plus penanda sisanya.
// Bila prop onZoom diberikan, gambar menjadi tombol yang membuka lightbox —
// tanpa prop itu tampilannya tetap statis seperti semula.
export default function Thumbnail({ photos = [], onZoom, className = 'h-14 w-20' }) {
  const berfoto = photos.filter(f => f.data)
  const utama = berfoto[0]

  if (!utama) {
    return <span className="text-xs text-slate-400">Tanpa lampiran</span>
  }

  const sisa = berfoto.length - 1
  const penanda = sisa > 0
    ? <span className="text-[10px] font-bold text-slate-500">+{sisa}</span>
    : null

  if (!onZoom) {
    return (
      <div className="flex items-center gap-2">
        <img
          src={utama.data}
          alt={utama.nama}
          className={`${className} shrink-0 rounded-md border border-slate-200 bg-slate-100 object-cover`}
        />
        {penanda}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onZoom(utama)}
        title="Klik untuk memperbesar"
        className={`group relative shrink-0 cursor-pointer overflow-hidden rounded-md border border-slate-200 bg-slate-100 ${className}`}
      >
        <img
          src={utama.data}
          alt={utama.nama}
          className="h-full w-full object-cover transition duration-200 group-hover:scale-110"
        />
        <span className="absolute inset-0 grid place-items-center bg-navy/0 text-white/0 transition duration-200 group-hover:bg-navy/50 group-hover:text-white">
          <IkonPerbesar />
        </span>
      </button>
      {penanda}
    </div>
  )
}
