// Mengubah HTML rich text editor menjadi teks polos berbaris untuk sel PDF.
// Daftar bernomor dipertahankan sebagai "1. ", "2. " pada baris terpisah —
// tanpa ini isi daftar akan menyatu jadi satu kalimat panjang di dalam PDF.

export function htmlToPlainText(html) {
  if (typeof html !== 'string' || !html) return ''

  if (typeof DOMParser === 'undefined') {
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(li|div|p|ol|ul)>/gi, '\n')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .split('\n').map(b => b.replace(/\s+/g, ' ').trim()).join('\n')
      .replace(/\n{2,}/g, '\n')
      .trim()
  }

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const bagian = []

  const jelajah = (node) => {
    for (const anak of node.childNodes) {
      if (anak.nodeType === Node.TEXT_NODE) {
        bagian.push(anak.nodeValue.replace(/\s+/g, ' '))
        continue
      }
      if (anak.nodeType !== Node.ELEMENT_NODE) continue

      const tag = anak.tagName.toUpperCase()

      if (tag === 'BR') {
        bagian.push('\n')
        continue
      }

      if (tag === 'OL' || tag === 'UL') {
        const item = Array.from(anak.children).filter(c => c.tagName.toUpperCase() === 'LI')
        item.forEach((li, i) => {
          bagian.push('\n', tag === 'OL' ? `${i + 1}. ` : '- ')
          jelajah(li)
        })
        bagian.push('\n')
        continue
      }

      if (tag === 'DIV' || tag === 'P' || tag === 'LI') {
        bagian.push('\n')
        jelajah(anak)
        bagian.push('\n')
        continue
      }

      jelajah(anak)
    }
  }

  jelajah(doc.body)

  return bagian.join('')
    .replace(/&nbsp;/gi, ' ')
    .split('\n')
    .map(b => b.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{2,}/g, '\n')
    .trim()
}
