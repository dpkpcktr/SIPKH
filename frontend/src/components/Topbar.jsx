import IkonMenu from './IkonMenu'
import { formatTanggalLengkap } from '../utils/date'

export default function Topbar({ role, title, onMenu }) {
  return (
    <header className="flex min-h-[72px] items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenu} aria-label="Buka menu navigasi" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-navy transition hover:bg-slate-50 md:hidden">
          <IkonMenu />
        </button>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-bold tracking-[.15em] text-gold">SIPKH / {role === 'sek' ? 'EXECUTIVE OFFICE' : role === 'kabag' ? 'DIVISION OFFICE' : role === 'admin' ? 'ADMIN OFFICE' : 'EMPLOYEE PORTAL'}</p>
          <h1 className="mt-1 truncate font-serif text-base font-bold text-navy sm:text-lg">{title}</h1>
        </div>
      </div>
      <p className="hide-mobile shrink-0 text-right text-xs text-slate-500"><b className="text-slate-700">{formatTanggalLengkap()}</b><br />Periode pelaporan hari ini</p>
    </header>
  )
}
