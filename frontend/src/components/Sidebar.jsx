import { useState } from 'react'
import Logo from './Logo'
import IkonPengguna from './IkonPengguna'
import ProfilModal from './ProfilModal'
import { useApp } from '../context/AppContext'
import { menu, profilCadangan } from '../data/navigasi'

// Jabatan disusun dari nama unit milik akun yang login, bukan teks tetap.
// Awalan "Kepala"/"Staf" cocok untuk kedua bentuk unit — "Bidang …" maupun
// "Sub Bagian …" — sehingga tidak perlu daftar nama di sisi frontend.
function jabatan(role, namaBidang, cadangan) {
  if (!namaBidang) return cadangan
  return role === 'kabag' ? `Kepala ${namaBidang}` : `Staf ${namaBidang}`
}

const GLYPH = { dashboard: '▦', submit: '↥', history: '◷', monitoring: '⌁', statistics: '◉' }

export default function Sidebar({ role, page, setPage, logout, terbuka = false, onTutup = () => {} }) {
  const { user } = useApp()
  const [profilTerbuka, setProfilTerbuka] = useState(false)
  const [namaCadangan, jabatanCadangan] = profilCadangan[role]
  const name = user?.nama ?? namaCadangan
  const title = jabatan(role, user?.nama_bidang, jabatanCadangan)

  const pilihHalaman = (id) => { setPage(id); onTutup() }
  const bukaProfil = () => { setProfilTerbuka(true); onTutup() }

  const isi = (
    <>
      <div className="border-b border-white/10 p-5">
        <div className="flex items-center gap-3">
          <Logo className="h-12 w-auto shrink-0 rounded-md object-contain" />
          <div className="min-w-0">
            <p className="text-[9px] font-bold tracking-[.14em] text-blue-200">DINAS PKPCKTR</p>
          </div>
        </div>
      </div>

      <div className="p-4">
        <button onClick={bukaProfil} title="Profil & Pengaturan" className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-white/20 hover:bg-white/10">
          <div className="flex items-center gap-3">
            <b className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold text-navy"><IkonPengguna className="h-5 w-5" /></b>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{name}</p>
              <p className="truncate text-[10px] text-blue-200" title={title}>{title}</p>
            </div>
          </div>
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-3">
        {menu[role].map(([id, label]) => (
          <button key={id} onClick={() => pilihHalaman(id)} className={`nav-item ${page === id ? 'nav-item-active' : ''}`}>
            <span className="w-5 text-center">{GLYPH[id] ?? '▤'}</span>{label}
          </button>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button onClick={logout} className="nav-item text-blue-200 hover:text-rose-200">
          <span className="w-5 text-center">↪</span>Keluar
        </button>
      </div>
    </>
  )

  return (
    <>
      <aside className="hidden h-screen w-64 shrink-0 flex-col bg-navy text-white md:flex">{isi}</aside>

      {terbuka && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div onClick={onTutup} className="absolute inset-0 bg-navy/60 backdrop-blur-sm" />
          <aside className="absolute inset-y-0 left-0 flex w-64 max-w-[85%] flex-col bg-navy text-white shadow-2xl">
            <button onClick={onTutup} aria-label="Tutup menu" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-xl text-blue-200 transition hover:bg-white/10 hover:text-white">×</button>
            {isi}
          </aside>
        </div>
      )}

      {profilTerbuka && <ProfilModal onClose={() => setProfilTerbuka(false)} />}
    </>
  )
}
