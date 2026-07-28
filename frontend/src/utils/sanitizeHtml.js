// Pembersih HTML berbasis daftar-izin (allowlist).
// Uraian tugas disimpan sebagai HTML dari rich text editor, lalu ditampilkan
// memakai dangerouslySetInnerHTML — jadi semua isi wajib melewati fungsi ini.

const TAG_DIIZINKAN = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'OL', 'UL', 'LI', 'BR', 'P', 'DIV', 'SPAN'])
const TAG_DIBUANG = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'BASE', 'FORM', 'INPUT', 'BUTTON', 'NOSCRIPT', 'TEMPLATE', 'IMG', 'SVG'])

const BATAS_ITERASI = 20

export function sanitizeHtml(html) {
  if (typeof html !== 'string' || !html) return ''
  if (typeof DOMParser === 'undefined') return ''

  // DOMParser menghasilkan dokumen inert: skrip tidak dieksekusi dan
  // resource eksternal tidak diminta, berbeda dengan element.innerHTML.
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const body = doc.body
  if (!body) return ''

  // Membuka bungkus tag terlarang memindahkan anaknya naik satu tingkat,
  // sehingga perlu diulang sampai tidak ada lagi yang berubah.
  let berubah = true
  let iterasi = 0
  while (berubah && iterasi < BATAS_ITERASI) {
    berubah = false
    iterasi += 1

    for (const el of Array.from(body.querySelectorAll('*'))) {
      const tag = el.tagName.toUpperCase()

      if (TAG_DIBUANG.has(tag)) {
        el.remove()
        berubah = true
        continue
      }

      if (!TAG_DIIZINKAN.has(tag)) {
        while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el)
        el.remove()
        berubah = true
        continue
      }

      if (el.attributes.length) {
        for (const attr of Array.from(el.attributes)) el.removeAttribute(attr.name)
        berubah = true
      }
    }
  }

  return body.innerHTML
}

/** Teks polos dari HTML — untuk mengecek isi benar-benar kosong. */
export function teksPolos(html) {
  if (typeof html !== 'string' || !html) return ''
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Editor yang hanya berisi "<div><br></div>" tetap dianggap kosong. */
export function richTextKosong(html) {
  return teksPolos(html) === ''
}
