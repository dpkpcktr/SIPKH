import Logo from '../components/Logo'
import { KOLOM, LABEL_PERAN } from './skema'

export default function Layout({ profil, onLogout, judul, deskripsi, children }) {
  const nama = profil?.[KOLOM.profil.nama] ?? 'Pengguna'
  const nip = profil?.[KOLOM.profil.nip]
  const bidang = profil?.[KOLOM.profil.bidang]
  const peran = LABEL_PERAN[profil?.[KOLOM.profil.role]] ?? profil?.[KOLOM.profil.role]

  return (
    <div className="min-h-screen bg-workspace">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Logo className="h-10 w-auto shrink-0 rounded-md object-contain" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[.15em] text-gold">SIPKH</p>
              <p className="truncate font-serif text-base font-bold text-navy">{nama}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-slate-700">{peran}</p>
              <p className="text-[11px] text-slate-500">{bidang || (nip ? `NIP. ${nip}` : '—')}</p>
            </div>
            <button
              onClick={onLogout}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-navy transition hover:bg-slate-50"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-5 sm:p-7">
        <section className="rounded-xl bg-navy px-6 py-6 text-white">
          <p className="text-[10px] font-bold tracking-[.16em] text-gold">{peran?.toUpperCase()}</p>
          <h1 className="mt-2 font-serif text-2xl font-bold">{judul}</h1>
          {deskripsi && <p className="mt-2 text-sm text-blue-100">{deskripsi}</p>}
        </section>
        {children}
      </main>
    </div>
  )
}
