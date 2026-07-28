import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { mapLaporanPegawai, mapLaporanBidang } from '../api/mappers'
import { demoCredentials, roleKey } from '../data/mockData'

const AppContext = createContext(null)

// Metrik sederhana tanpa status.
const STATISTIK_KOSONG = {
  laporan_hari_ini: 0,
  bidang_hari_ini: 0,
  bidang_aktif: 0,
  total_laporan: 0,
  total_bidang: 0,
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [myReports, setMyReports] = useState([])
  const [staffRows, setStaffRows] = useState([])
  const [jumlahPegawai, setJumlahPegawai] = useState(0)
  const [sentDivisionRows, setSentDivisionRows] = useState([])
  const [divisionRows, setDivisionRows] = useState([])
  const [bidangList, setBidangList] = useState([])
  const [statistik, setStatistik] = useState(STATISTIK_KOSONG)
  const [errorTerakhir, setErrorTerakhir] = useState('')

  const role = roleKey(user)

  const catatError = useCallback((konteks, err) => {
    const pesan = err?.message ?? String(err)
    console.error(`[SIPKH] ${konteks}: ${pesan}`)
    setErrorTerakhir(pesan)
  }, [])

  // --- Autentikasi -----------------------------------------------------------

  const login = useCallback(async (peran) => {
    const kredensial = demoCredentials[peran]
    if (!kredensial) return false
    try {
      const { user: akun } = await api.login(kredensial.nip, kredensial.password)
      setUser(akun)
      setErrorTerakhir('')
      return true
    } catch (err) {
      catatError('Login gagal', err)
      return false
    }
  }, [catatError])

  const logout = useCallback(() => {
    setUser(null)
    setMyReports([])
    setStaffRows([])
    setJumlahPegawai(0)
    setSentDivisionRows([])
    setDivisionRows([])
    setBidangList([])
    setStatistik(STATISTIK_KOSONG)
    setErrorTerakhir('')
  }, [])

  // --- Pengambilan data ------------------------------------------------------

  const refreshMyReports = useCallback(async () => {
    if (user?.role !== 'pegawai') return
    try {
      const { data } = await api.riwayatPegawai(user.nip)
      setMyReports(data.map(mapLaporanPegawai))
    } catch (err) {
      catatError('Gagal memuat riwayat laporan', err)
    }
  }, [user, catatError])

  const refreshStaffRows = useCallback(async () => {
    if (user?.role !== 'kabag') return
    try {
      const { data, jumlah_pegawai } = await api.stafBidang(user.bidang_id)
      setStaffRows(data.map(mapLaporanPegawai))
      setJumlahPegawai(jumlah_pegawai ?? 0)
    } catch (err) {
      catatError('Gagal memuat lampiran bukti kinerja staf', err)
    }
  }, [user, catatError])

  // Riwayat laporan bidang yang sudah dikirim Kabag ke Sekretaris.
  const refreshSentDivisionRows = useCallback(async () => {
    if (user?.role !== 'kabag') return
    try {
      const { data } = await api.laporanBidangTerkirim(user.bidang_id)
      setSentDivisionRows(data.map(mapLaporanBidang))
    } catch (err) {
      catatError('Gagal memuat riwayat laporan bidang', err)
    }
  }, [user, catatError])

  const refreshDivisionRows = useCallback(async () => {
    try {
      const { data, statistik: ringkasan } = await api.laporanSekretaris()
      setDivisionRows(data.map(mapLaporanBidang))
      setStatistik(ringkasan ?? STATISTIK_KOSONG)
    } catch (err) {
      catatError('Gagal memuat laporan bidang', err)
    }
  }, [catatError])

  // Daftar seluruh bidang — dasar widget kepatuhan pada halaman Manajemen.
  const refreshBidangList = useCallback(async () => {
    try {
      const { data } = await api.daftarBidang()
      setBidangList(data ?? [])
    } catch (err) {
      catatError('Gagal memuat daftar bidang', err)
    }
  }, [catatError])

  // --- Aksi ------------------------------------------------------------------

  // Pegawai mengunggah lampiran bukti kinerja; keterangan hanya pelengkap.
  const submitReport = useCallback(async ({ iso, keterangan, photos }) => {
    if (!user) return false
    try {
      await api.kirimLaporanPegawai({
        nip_pegawai: user.nip,
        tanggal: iso,
        keterangan,
        photos,
      })
      await refreshMyReports()
      return true
    } catch (err) {
      catatError('Gagal mengirim lampiran bukti kinerja', err)
      return false
    }
  }, [user, refreshMyReports, catatError])

  // Kabag mengirim rangkuman yang ia tulis sendiri beserta lampiran bukti kinerja staf.
  const sendDivisionReport = useCallback(async (ringkasan, laporanIds) => {
    if (!user?.bidang_id) return false
    try {
      await api.compileBidang({
        bidang_id: user.bidang_id,
        laporan_ids: laporanIds ?? [],
        ringkasan,
      })
      await Promise.all([refreshSentDivisionRows(), refreshDivisionRows()])
      return true
    } catch (err) {
      catatError('Gagal mengirim laporan bidang', err)
      return false
    }
  }, [user, refreshSentDivisionRows, refreshDivisionRows, catatError])

  // Muat data awal sesuai peran begitu user berhasil login.
  useEffect(() => {
    if (!user) return
    if (user.role === 'pegawai') refreshMyReports()
    if (user.role === 'kabag') { refreshStaffRows(); refreshSentDivisionRows() }
    if (user.role === 'sekretaris') { refreshDivisionRows(); refreshBidangList() }
  }, [user, refreshMyReports, refreshStaffRows, refreshSentDivisionRows, refreshDivisionRows, refreshBidangList])

  const value = useMemo(() => ({
    user,
    role,
    login,
    logout,
    myReports,
    staffRows,
    jumlahPegawai,
    sentDivisionRows,
    divisionRows,
    bidangList,
    statistik,
    errorTerakhir,
    refreshMyReports,
    refreshStaffRows,
    refreshSentDivisionRows,
    refreshDivisionRows,
    refreshBidangList,
    submitReport,
    sendDivisionReport,
  }), [
    user, role, login, logout, myReports, staffRows, jumlahPegawai, sentDivisionRows,
    divisionRows, bidangList, statistik, errorTerakhir, refreshMyReports, refreshStaffRows,
    refreshSentDivisionRows, refreshDivisionRows, refreshBidangList, submitReport,
    sendDivisionReport,
  ])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
