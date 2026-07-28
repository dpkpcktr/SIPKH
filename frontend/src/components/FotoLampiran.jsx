import IkonPerbesar from './IkonPerbesar'

// Menampilkan lampiran foto. Bila ada data Base64, gambarnya dirender sungguhan;
// kalau tidak, kotak penanda lama tetap dipakai sebagai cadangan.
// Prop onZoom bersifat opsional — bila diberikan, foto dapat diklik untuk diperbesar.
export default function FotoLampiran({ photos = [], tinggi = 'h-24', onZoom }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-3">
      {photos.map((foto, i) => (
        <div key={`${foto.nama}-${i}`} className="overflow-hidden rounded-lg border border-slate-200">
          {foto.data
            ? (onZoom
                ? <button
                    type="button"
                    onClick={() => onZoom(foto)}
                    title="Klik untuk memperbesar"
                    className={`group relative block w-full ${tinggi} cursor-pointer overflow-hidden bg-slate-100`}
                  >
                    <img src={foto.data} alt={foto.nama} className="h-full w-full object-cover transition duration-200 group-hover:scale-105" />
                    <span className="absolute inset-0 grid place-items-center bg-navy/0 text-white/0 transition duration-200 group-hover:bg-navy/45 group-hover:text-white">
                      <IkonPerbesar />
                    </span>
                  </button>
                : <img src={foto.data} alt={foto.nama} className={`${tinggi} w-full bg-slate-100 object-cover`} />)
            : <div className={`grid ${tinggi} place-items-center ${i % 2 ? 'bg-emerald-50 text-forest' : 'bg-blue-50 text-navy'}`}>▧</div>}
          <p className="truncate px-3 py-2 text-xs text-slate-600">{foto.nama}</p>
        </div>
      ))}
    </div>
  )
}
