import { useState } from 'react'
import Logo from './Logo'
import IkonPengguna from './IkonPengguna'
import ProfilModal from './ProfilModal'
import { useApp } from '../context/AppContext'
import { menu, profile } from '../data/mockData'

// Jabatan disusun dari nama unit milik akun yang login, bukan teks tetap.
// Awalan "Kepala"/"Staf" cocok untuk kedua bentuk unit — "Bidang …" maupun
// "Sub Bagian …" — sehingga tidak perlu daftar nama di sisi frontend.
function jabatan(role, namaBidang, cadangan) {
  if (!namaBidang) return cadangan
  return role === 'kabag' ? `Kepala ${namaBidang}` : `Staf ${namaBidang}`
}

export default function Sidebar({ role, page, setPage, logout }) { const { user } = useApp(); const [profilTerbuka, setProfilTerbuka] = useState(false); const [namaCadangan, jabatanCadangan] = profile[role]; const name = user?.nama ?? namaCadangan; const title = jabatan(role, user?.nama_bidang, jabatanCadangan); return <><aside className="hide-mobile flex h-screen w-64 shrink-0 flex-col bg-navy text-white"><div className="border-b border-white/10 p-5"><div className="flex items-center gap-3"><Logo className="h-12 w-auto shrink-0 rounded-md object-contain" /><div className="min-w-0"><p className="text-[9px] font-bold tracking-[.14em] text-blue-200">DINAS PKPCKTR</p></div></div></div><div className="p-4"><button onClick={() => setProfilTerbuka(true)} title="Profil & Pengaturan" className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-white/20 hover:bg-white/10"><div className="flex items-center gap-3"><b className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold text-navy"><IkonPengguna className="h-5 w-5" /></b><div className="min-w-0"><p className="truncate text-xs font-semibold">{name}</p><p className="truncate text-[10px] text-blue-200" title={title}>{title}</p></div></div></button></div><nav className="flex-1 space-y-1 px-4 py-3">{menu[role].map(([id, label]) => <button key={id} onClick={() => setPage(id)} className={`nav-item ${page === id ? 'nav-item-active' : ''}`}><span className="w-5 text-center">{id === 'dashboard' ? '▦' : id === 'submit' ? '↥' : id === 'history' ? '◷' : id === 'monitoring' ? '⌁' : id === 'statistics' ? '◉' : '▤'}</span>{label}</button>)}</nav><div className="border-t border-white/10 p-4"><button onClick={logout} className="nav-item text-blue-200 hover:text-rose-200"><span className="w-5 text-center">↪</span>Keluar</button></div></aside>{profilTerbuka && <ProfilModal onClose={() => setProfilTerbuka(false)} />}</> }
