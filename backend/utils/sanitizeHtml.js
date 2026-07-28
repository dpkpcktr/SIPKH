// Pembersih HTML sisi server — lapis pertahanan tambahan.
// Uraian tugas dikirim sebagai HTML dari rich text editor, jadi elemen dan
// atribut yang bisa mengeksekusi skrip dibuang sebelum disimpan.
//
// Catatan: pembersih utama ada di frontend (src/utils/sanitizeHtml.js) yang
// memakai DOM parser dengan daftar-izin. Yang di sini berbasis regex dan hanya
// bertugas menahan payload paling jelas agar tidak ikut tersimpan.

const BLOK_BERBAHAYA = /<(script|style|iframe|object|embed|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi
const TAG_BERBAHAYA = /<\/?(script|style|iframe|object|embed|noscript|link|meta|base|form|input|button)\b[^>]*>/gi
const ATRIBUT_EVENT = /\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi
const URL_SKRIP = /\s(href|src|xlink:href)\s*=\s*("|')?\s*javascript:[^"'>\s]*("|')?/gi

export function sanitizeHtml(html) {
  if (typeof html !== 'string') return ''
  return html
    .replace(BLOK_BERBAHAYA, '')
    .replace(TAG_BERBAHAYA, '')
    .replace(ATRIBUT_EVENT, '')
    .replace(URL_SKRIP, '')
    .trim()
}

/** Teks polos dari HTML — dipakai untuk memvalidasi isi benar-benar tidak kosong. */
export function teksPolos(html) {
  if (typeof html !== 'string') return ''
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
