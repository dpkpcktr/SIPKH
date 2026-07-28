import { sanitizeHtml } from '../utils/sanitizeHtml'

// Menampilkan uraian tugas yang tersimpan sebagai HTML dari rich text editor.
// - HTML dibersihkan lewat daftar-izin sebelum masuk dangerouslySetInnerHTML.
// - whitespace-pre-wrap menjaga baris baru pada teks polos lama tetap turun.
// - overflow-wrap:anywhere membuat kata panjang tanpa spasi ikut membungkus ke
//   bawah, bukan melebar keluar sel tabel.
// - Tailwind preflight menghapus penanda list, jadi list-decimal/list-disc
//   dikembalikan di sini agar daftar bernomor tampil menurun, bukan menyamping.
export default function RichText({ html, className = '' }) {
  return (
    <div
      className={`whitespace-pre-wrap [overflow-wrap:anywhere] [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  )
}
