import Seal from './Seal'

// Logo resmi di-resolve lewat import.meta.glob, bukan import statis.
//
// Alasannya: `import logo from '../assets/logo-sipkh.png'` akan menggagalkan
// seluruh build Vite selama berkasnya belum ada. Glob mengembalikan objek kosong
// bila tidak ada yang cocok, sehingga aplikasi tetap jalan dan otomatis memakai
// logo begitu berkasnya diletakkan — tanpa perlu menyentuh kode lagi.
//
// Ekstensi apa pun di bawah ini diterima; yang pertama cocok yang dipakai.
const berkas = import.meta.glob('../assets/logo-sipkh.{svg,png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
})

// Bila nanti tersedia versi .svg, itu yang dipakai — hasilnya tetap tajam di
// layar beresolusi tinggi. Tanpa pengurutan ini, .png menang karena glob
// mengembalikan hasil berurut abjad.
const urut = Object.entries(berkas).sort(
  ([a], [b]) => (a.endsWith('.svg') ? 0 : 1) - (b.endsWith('.svg') ? 0 : 1),
)

export const logoUrl = urut[0]?.[1] ?? null

/** Menampilkan logo resmi; selama berkas belum ada, lambang lama tetap dipakai. */
export default function Logo({ className = 'h-11 w-auto object-contain' }) {
  if (!logoUrl) return <Seal />
  return <img src={logoUrl} alt="Logo SIPKH — Dinas PKPCKTR" className={className} />
}
