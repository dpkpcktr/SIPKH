import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Login from './pages/Login'
import PegawaiDashboard from './pages/PegawaiDashboard'
import KabagDashboard from './pages/KabagDashboard'
import SekretarisDashboard from './pages/SekretarisDashboard'

function AppShell() { const { role, login, logout } = useApp(); const [page, setPage] = useState('dashboard'); if (!role) return <Login onLogin={async r => { const berhasil = await login(r); if (berhasil) setPage('dashboard'); return berhasil }} />; const title = role === 'pegawai' ? page === 'dashboard' ? 'Dashboard Pegawai' : page === 'submit' ? 'Laporan Harian' : 'Riwayat Laporan' : role === 'kabag' ? page === 'division' ? 'Laporan Bidang' : 'Dashboard Kepala Bidang' : page === 'statistics' ? 'Statistik' : page === 'management' ? 'Manajemen' : page === 'reports' ? 'Laporan Bidang' : 'Dashboard Eksekutif'; return <div className="flex h-screen overflow-hidden bg-workspace"><Sidebar role={role} page={page} setPage={setPage} logout={() => { logout(); setPage('dashboard') }} /><div className="flex min-w-0 flex-1 flex-col"><Topbar role={role} title={title} />{role === 'pegawai' ? <PegawaiDashboard page={page} navigate={setPage} /> : role === 'kabag' ? <KabagDashboard page={page} /> : <SekretarisDashboard page={page} />}</div></div> }

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
