import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { ToastProvider } from './components/ToastProvider'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Login from './pages/Login'
import PegawaiDashboard from './pages/PegawaiDashboard'
import KabagDashboard from './pages/KabagDashboard'
import SekretarisDashboard from './pages/SekretarisDashboard'
import AdminDashboard from './pages/AdminDashboard'

function AppShell() { const { role, login, logout } = useApp(); const [page, setPage] = useState('dashboard'); const [menuTerbuka, setMenuTerbuka] = useState(false); if (!role) return <Login onLogin={async (nip, password) => { const berhasil = await login(nip, password); if (berhasil) setPage('dashboard'); return berhasil }} />; const title = role === 'admin' ? 'Manajemen Pegawai' : role === 'pegawai' ? page === 'dashboard' ? 'Dashboard Pegawai' : page === 'submit' ? 'Laporan Harian' : 'Riwayat Laporan' : role === 'kabag' ? page === 'laporan-bidang' ? 'Laporan Bidang' : page === 'monitoring' ? 'Monitoring Pegawai' : 'Dashboard Kepala Bidang' : page === 'statistics' ? 'Statistik' : page === 'management' ? 'Manajemen' : page === 'reports' ? 'Laporan Bidang' : 'Dashboard Eksekutif'; return <div className="flex h-screen overflow-hidden bg-workspace"><Sidebar role={role} page={page} setPage={setPage} logout={() => { logout(); setPage('dashboard') }} terbuka={menuTerbuka} onTutup={() => setMenuTerbuka(false)} /><div className="flex min-w-0 flex-1 flex-col"><Topbar role={role} title={title} onMenu={() => setMenuTerbuka(true)} />{role === 'admin' ? <AdminDashboard page={page} /> : role === 'pegawai' ? <PegawaiDashboard page={page} navigate={setPage} /> : role === 'kabag' ? <KabagDashboard page={page} /> : <SekretarisDashboard page={page} />}</div></div> }

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ToastProvider>
  )
}
