import IkonPerbesar from './IkonPerbesar'

// Deretan lampiran bukti kinerja dalam strip mendatar yang bisa digeser,
// sehingga beberapa gambar tetap muat pada sel tabel yang sempit.
export default function Thumbnail({ photos = [], onZoom, className = 'h-14 w-20' }) {
  const berfoto = photos.filter(f => f.data)

  if (!berfoto.length) {
    return <span className="text-xs text-slate-400">Tanpa lampiran</span>
  }

  return (
    <div className="flex max-w-[240px] items-center gap-2 overflow-x-auto pb-1">
      {berfoto.map((foto, i) => (
        onZoom ? (
          <button
            key={`${foto.nama}-${i}`}
            type="button"
            onClick={() => onZoom(foto)}
            title="Klik untuk memperbesar"
            className={`group relative shrink-0 cursor-pointer overflow-hidden rounded-md border border-slate-200 bg-slate-100 ${className}`}
          >
            <img src={foto.data} alt={foto.nama} className="h-full w-full object-cover transition duration-200 group-hover:scale-110" />
            <span className="absolute inset-0 grid place-items-center bg-navy/0 text-white/0 transition duration-200 group-hover:bg-navy/50 group-hover:text-white">
              <IkonPerbesar className="h-4 w-4" />
            </span>
          </button>
        ) : (
          <img
            key={`${foto.nama}-${i}`}
            src={foto.data}
            alt={foto.nama}
            className={`${className} shrink-0 rounded-md border border-slate-200 bg-slate-100 object-cover`}
          />
        )
      ))}
    </div>
  )
}
