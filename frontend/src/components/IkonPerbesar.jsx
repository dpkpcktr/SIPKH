// Ikon kaca pembesar sebagai SVG inline — glyph teks seperti ⌕ dukungan fontnya
// tidak merata antar sistem, sedangkan SVG dijamin tampil sama di mana pun.
export default function IkonPerbesar({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.8-3.8" strokeLinecap="round" />
    </svg>
  )
}
