// Siluet pengguna generik, setara ikon "User" milik lucide-react.
// Ditulis sebagai SVG inline agar tidak menambah dependensi hanya untuk satu ikon.
export default function IkonPengguna({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.2 3.6-6.8 8-6.8s8 2.6 8 6.8" />
    </svg>
  )
}
