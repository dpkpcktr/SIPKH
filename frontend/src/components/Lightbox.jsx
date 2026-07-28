import { useEffect } from 'react'

// Pratinjau lampiran bukti kinerja ukuran penuh.
// Ditutup lewat tombol ×, klik latar, atau tombol Escape.
export default function Lightbox({ foto, onClose }) {
  useEffect(() => {
    const tekan = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', tekan)
    return () => window.removeEventListener('keydown', tekan)
  }, [onClose])

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail Lampiran Bukti Kinerja — ${foto.nama}`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/80 p-4 backdrop-blur-sm"
    >
      {/* stopPropagation supaya klik pada gambar tidak ikut menutup overlay */}
      <img
        src={foto.data}
        alt={foto.nama}
        onClick={e => e.stopPropagation()}
        className="max-h-[80vh] max-w-4xl rounded-lg object-contain shadow-2xl"
      />

      <p className="text-xs text-blue-100">
        Detail Lampiran Bukti Kinerja · {foto.nama} <span className="text-white/40">· klik di luar gambar atau tekan Esc untuk menutup</span>
      </p>

      <button
        onClick={onClose}
        aria-label="Tutup detail lampiran bukti kinerja"
        className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/20"
      >
        ×
      </button>
    </div>
  )
}
