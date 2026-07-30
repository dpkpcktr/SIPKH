import { useEffect, useRef } from 'react'
import { richTextKosong } from '../utils/sanitizeHtml'

// Rich text editor sederhana berbasis contentEditable + document.execCommand.
// Menghasilkan HTML (<b>, <i>, <ol><li>) yang disimpan apa adanya ke Supabase.
export default function RichTextEditor({ value, onChange, placeholder }) {
  const ref = useRef(null)

  // Editor sengaja tidak dikendalikan penuh oleh React: menulis ulang innerHTML
  // pada setiap ketikan akan melompatkan kursor ke awal. Nilai hanya ditulis
  // balik ketika parent mengosongkan value, misalnya setelah laporan terkirim.
  useEffect(() => {
    const el = ref.current
    if (el && richTextKosong(value) && !richTextKosong(el.innerHTML)) el.innerHTML = ''
  }, [value])

  const sync = () => onChange(ref.current?.innerHTML ?? '')

  const jalankan = (perintah) => {
    const el = ref.current
    if (!el) return
    el.focus()
    // styleWithCSS=false → hasilkan tag semantik <b>/<i>, bukan <span style="…">.
    // Atribut style dibuang saat sanitasi, jadi tag semantik yang bertahan.
    try { document.execCommand('styleWithCSS', false, false) } catch { /* browser lama — abaikan */ }
    document.execCommand(perintah, false)
    sync()
  }

  // preventDefault pada mousedown menjaga seleksi teks tidak hilang saat
  // tombol toolbar ditekan — tanpa ini execCommand tidak punya target.
  const tombol = (perintah) => ({
    type: 'button',
    onMouseDown: (e) => e.preventDefault(),
    onClick: () => jalankan(perintah),
  })

  const kosong = richTextKosong(value)

  // overflow-wrap:anywhere pada area ketik — kata atau tautan panjang tanpa spasi
  // ikut turun ke baris berikutnya, tidak lagi memanjang ke samping lalu terpotong
  // oleh overflow-hidden pada pembungkusnya.

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 focus-within:border-navy focus-within:ring-4 focus-within:ring-navy/10">
      <div className="flex gap-1 border-b border-slate-200 bg-slate-50 p-1.5 text-xs font-bold text-slate-500">
        <button {...tombol('bold')} title="Tebal" className="rounded px-2 py-1 hover:bg-white">B</button>
        <button {...tombol('italic')} title="Miring" className="rounded px-2 py-1 italic hover:bg-white">I</button>
        <button {...tombol('insertOrderedList')} title="Daftar bernomor" className="rounded px-2 py-1 hover:bg-white">☷</button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder}
        data-placeholder={placeholder}
        onInput={sync}
        onBlur={sync}
        className={`min-h-40 w-full resize-none p-3 text-sm outline-none [overflow-wrap:anywhere] [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 ${kosong ? 'before:pointer-events-none before:text-slate-400 before:content-[attr(data-placeholder)]' : ''}`}
      />
    </div>
  )
}
