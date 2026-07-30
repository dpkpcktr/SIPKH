import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import supabase, { buatKlienSementara } from '../supabaseClient'
import { emailDariNip, KOLOM, PERAN, TABEL } from '../supabase/skema'
import { unggahBanyakKeCloudinary } from '../utils/cloudinary'
import { roleKey } from '../data/navigasi'
import { formatDisplayDate, formatDateTime, jamMenit, todayIso } from '../utils/date'

const AppContext = createContext(null)

const P = KOLOM.profil
const LP = KOLOM.laporanPegawai
const LB = KOLOM.laporanBidang

const STATISTIK_KOSONG = {
  laporan_hari_ini: 0,
  bidang_hari_ini: 0,
  bidang_aktif: 0,
  total_laporan: 0,
  total_bidang: 0,
}

const namaBerkasDariUrl = (url) => {
  try { return decodeURIComponent(url.split('/').pop().split('?')[0]) } catch { return 'lampiran' }
}

const dataUrlKeBlob = async (dataUrl) => (await fetch(dataUrl)).blob()

function mapLaporanPegawai(baris, profil) {
  const mentah = baris[LP.lampiran]
  const lampiran = (Array.isArray(mentah) ? mentah : [mentah]).filter(Boolean)
  return {
    id: baris[LP.id],
    iso: String(baris[LP.tanggal] ?? '').slice(0, 10),
    date: formatDisplayDate(String(baris[LP.tanggal] ?? '').slice(0, 10)),
    keterangan: baris[LP.deskripsi] ?? '',
    photos: lampiran.map(url => ({ nama: namaBerkasDariUrl(url), data: url })),
    nip: profil?.[P.nip] ?? '',
    name: profil?.[P.nama] ?? '',
    isCompiled: Boolean(baris[LP.terkompilasi]),
  }
}

function mapLaporanBidang(baris, profilKabag, detail) {
  return {
    id: baris[LB.id],
    iso: String(baris[LB.tanggal] ?? '').slice(0, 10),
    division: baris[LB.bidang] ?? '—',
    lead: profilKabag?.[P.nama] ?? '—',
    leadNip: profilKabag?.[P.nip] ?? null,
    submitted: formatDateTime(baris[LB.dibuat], String(baris[LB.tanggal] ?? '').slice(0, 10)),
    waktu: jamMenit(baris[LB.dibuat]),
    completion: 0,
    summary: baris[LB.rangkuman] ?? '',
    detail: detail ?? [],
  }
}

export function AppProvider({ children }) {
  const [profil, setProfil] = useState(null)
  const [emailAkun, setEmailAkun] = useState('')
  const [sesiSiap, setSesiSiap] = useState(false)
  const [myReports, setMyReports] = useState([])
  const [staffRows, setStaffRows] = useState([])
  const [pegawaiBidang, setPegawaiBidang] = useState([])
  const jumlahPegawai = pegawaiBidang.length
  const [sentDivisionRows, setSentDivisionRows] = useState([])
  const [divisionRows, setDivisionRows] = useState([])
  const [bidangList, setBidangList] = useState([])
  const [daftarPengguna, setDaftarPengguna] = useState([])
  const [statistik, setStatistik] = useState(STATISTIK_KOSONG)
  const [errorTerakhir, setErrorTerakhir] = useState('')

  const user = useMemo(() => (profil ? {
    id: profil[P.id],
    nip: profil[P.nip],
    nama: profil[P.nama],
    role: profil[P.role],
    bidang_id: profil[P.bidang],
    nama_bidang: profil[P.bidang],
  } : null), [profil])

  const role = roleKey(user)

  const catatError = useCallback((konteks, err) => {
    const pesan = err?.message ?? String(err)
    console.error(`[SIPKH] ${konteks}: ${pesan}`)
    setErrorTerakhir(pesan)
  }, [])

  const ambilProfil = useCallback(async (idPengguna) => {
    const { data, error } = await supabase
      .from(TABEL.profil).select('*').eq(P.id, idPengguna).maybeSingle()
    if (error) { catatError('Gagal memuat profil', error); return null }
    if (!data) { catatError('Profil tidak ditemukan', new Error('Baris profiles untuk akun ini belum ada.')); return null }
    return data
  }, [catatError])

  useEffect(() => {
    let batal = false

    supabase.auth.getSession().then(async ({ data }) => {
      const pengguna = data.session?.user
      if (pengguna) {
        const p = await ambilProfil(pengguna.id)
        if (!batal) { setProfil(p); setEmailAkun(pengguna.email ?? '') }
      }
      if (!batal) setSesiSiap(true)
    })

    const { data: langganan } = supabase.auth.onAuthStateChange(async (_peristiwa, sesi) => {
      if (batal) return
      if (!sesi?.user) { setProfil(null); setEmailAkun(''); return }
      const p = await ambilProfil(sesi.user.id)
      if (!batal) { setProfil(p); setEmailAkun(sesi.user.email ?? '') }
    })

    return () => { batal = true; langganan.subscription.unsubscribe() }
  }, [ambilProfil])

  // Pengguna hanya mengetik NIP; email Supabase dibentuk otomatis di sini.
  const login = useCallback(async (nip, password) => {
    setErrorTerakhir('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: emailDariNip(nip), password })
    if (error) { catatError('Login gagal', error); return false }
    const p = await ambilProfil(data.user.id)
    if (!p) return false
    setProfil(p)
    setEmailAkun(data.user.email ?? '')
    return true
  }, [ambilProfil, catatError])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setProfil(null)
    setEmailAkun('')
    setMyReports([])
    setStaffRows([])
    setPegawaiBidang([])
    setSentDivisionRows([])
    setDivisionRows([])
    setBidangList([])
    setDaftarPengguna([])
    setStatistik(STATISTIK_KOSONG)
    setErrorTerakhir('')
  }, [])

  const refreshMyReports = useCallback(async () => {
    if (profil?.[P.role] !== PERAN.pegawai) return
    const { data, error } = await supabase
      .from(TABEL.laporanPegawai).select('*')
      .eq(LP.pegawai, profil[P.id])
      .order(LP.tanggal, { ascending: false })
    if (error) { catatError('Gagal memuat riwayat laporan', error); return }
    setMyReports((data ?? []).map(b => mapLaporanPegawai(b, profil)))
  }, [profil, catatError])

  const refreshStaffRows = useCallback(async () => {
    if (profil?.[P.role] !== PERAN.kabag) return
    const { data: anggota, error: gagalProfil } = await supabase
      .from(TABEL.profil).select('*')
      .eq(P.bidang, profil[P.bidang]).eq(P.role, PERAN.pegawai)
    if (gagalProfil) { catatError('Gagal memuat pegawai bidang', gagalProfil); return }

    const peta = Object.fromEntries((anggota ?? []).map(a => [a[P.id], a]))
    setPegawaiBidang((anggota ?? []).map(a => ({
      id: a[P.id],
      nama: a[P.nama] ?? '—',
      nip: a[P.nip] ?? '—',
      bidang: a[P.bidang] ?? '—',
    })))

    const ids = Object.keys(peta)
    if (!ids.length) { setStaffRows([]); return }

    const { data, error } = await supabase
      .from(TABEL.laporanPegawai).select('*')
      .in(LP.pegawai, ids)
      .order(LP.tanggal, { ascending: false })
    if (error) { catatError('Gagal memuat laporan staf', error); return }
    setStaffRows((data ?? []).map(b => mapLaporanPegawai(b, peta[b[LP.pegawai]])))
  }, [profil, catatError])

  const susunLaporanBidang = useCallback(async (baris) => {
    const idKabag = [...new Set(baris.map(b => b[LB.kabag]).filter(Boolean))]
    const bidangTerkait = [...new Set(baris.map(b => b[LB.bidang]).filter(Boolean))]

    const [{ data: kabag }, { data: pegawai }] = await Promise.all([
      idKabag.length
        ? supabase.from(TABEL.profil).select('*').in(P.id, idKabag)
        : Promise.resolve({ data: [] }),
      bidangTerkait.length
        ? supabase.from(TABEL.profil).select('*').in(P.bidang, bidangTerkait).eq(P.role, PERAN.pegawai)
        : Promise.resolve({ data: [] }),
    ])

    const petaKabag = Object.fromEntries((kabag ?? []).map(k => [k[P.id], k]))
    const petaPegawai = Object.fromEntries((pegawai ?? []).map(p => [p[P.id], p]))
    const idPegawai = Object.keys(petaPegawai)

    let laporanStaf = []
    if (idPegawai.length) {
      const { data } = await supabase.from(TABEL.laporanPegawai).select('*').in(LP.pegawai, idPegawai)
      laporanStaf = data ?? []
    }

    return baris.map(b => {
      const tanggal = String(b[LB.tanggal] ?? '').slice(0, 10)
      const detail = laporanStaf
        .filter(l => petaPegawai[l[LP.pegawai]]?.[P.bidang] === b[LB.bidang])
        .filter(l => String(l[LP.tanggal] ?? '').slice(0, 10) === tanggal)
        .map(l => mapLaporanPegawai(l, petaPegawai[l[LP.pegawai]]))
      return mapLaporanBidang(b, petaKabag[b[LB.kabag]], detail)
    })
  }, [])

  const refreshSentDivisionRows = useCallback(async () => {
    if (profil?.[P.role] !== PERAN.kabag) return
    const { data, error } = await supabase
      .from(TABEL.laporanBidang).select('*')
      .eq(LB.bidang, profil[P.bidang])
      .order(LB.tanggal, { ascending: false })
    if (error) { catatError('Gagal memuat riwayat laporan bidang', error); return }
    setSentDivisionRows(await susunLaporanBidang(data ?? []))
  }, [profil, susunLaporanBidang, catatError])

  const refreshDivisionRows = useCallback(async () => {
    const { data, error } = await supabase
      .from(TABEL.laporanBidang).select('*')
      .order(LB.tanggal, { ascending: false })
    if (error) { catatError('Gagal memuat laporan bidang', error); return }

    const baris = data ?? []
    const tersusun = await susunLaporanBidang(baris)
    setDivisionRows(tersusun)

    const hariIni = todayIso()
    const masukHariIni = tersusun.filter(x => x.iso === hariIni)
    setStatistik(prev => ({
      ...prev,
      laporan_hari_ini: masukHariIni.length,
      bidang_hari_ini: new Set(masukHariIni.map(x => x.division)).size,
      bidang_aktif: new Set(tersusun.map(x => x.division)).size,
      total_laporan: tersusun.length,
    }))
  }, [susunLaporanBidang, catatError])

  // Hanya unit yang benar-benar punya akun terdaftar yang dipantau. Unit tanpa
  // pegawai belum relevan untuk dinilai kepatuhannya, sekaligus menjaga penyebut
  // statistik tetap mencerminkan kondisi nyata.
  const refreshBidangList = useCallback(async () => {
    const { data, error } = await supabase.from(TABEL.profil).select(P.bidang)
    if (error) { catatError('Gagal memuat daftar bidang', error); return }
    const daftar = [...new Set((data ?? []).map(b => b[P.bidang]).filter(Boolean))].sort()
    setBidangList(daftar.map(nama => ({ id: nama, nama })))
    setStatistik(prev => ({ ...prev, total_bidang: daftar.length }))
  }, [catatError])

  // Supabase tidak memverifikasi password lama pada updateUser, jadi keabsahannya
  // dibuktikan lebih dulu lewat signInWithPassword atas akun yang sama.
  const ubahPassword = useCallback(async (passwordLama, passwordBaru) => {
    setErrorTerakhir('')
    if (!emailAkun) {
      catatError('Gagal mengubah password', new Error('Sesi tidak lengkap. Silakan login ulang.'))
      return { berhasil: false, sebab: 'sesi' }
    }

    const { error: gagalVerifikasi } = await supabase.auth.signInWithPassword({
      email: emailAkun, password: passwordLama,
    })
    if (gagalVerifikasi) return { berhasil: false, sebab: 'password-lama' }

    const { error } = await supabase.auth.updateUser({ password: passwordBaru })
    if (error) { catatError('Gagal mengubah password', error); return { berhasil: false, sebab: 'update' } }
    return { berhasil: true }
  }, [emailAkun, catatError])

  const refreshDaftarPengguna = useCallback(async () => {
    const { data, error } = await supabase
      .from(TABEL.profil).select('*').order(P.nama, { ascending: true })
    if (error) { catatError('Gagal memuat daftar pengguna', error); return }
    setDaftarPengguna(data ?? [])
  }, [catatError])

  const tambahPegawai = useCallback(async ({ password, nip, nama, role: peran, bidang }) => {
    try {
      // Pendaftaran dijalankan klien sementara supaya sesi Admin tidak tergusur.
      const sementara = buatKlienSementara()
      const { data, error } = await sementara.auth.signUp({ email: emailDariNip(nip), password })
      if (error) throw error

      const idBaru = data.user?.id
      if (!idBaru) throw new Error('Supabase tidak mengembalikan ID pengguna baru.')

      // Penulisan profil tetap lewat klien utama, jadi berjalan sebagai Admin —
      // inilah yang dituntut kebijakan RLS "profiles: tambah".
      const { error: gagalProfil } = await supabase.from(TABEL.profil).insert({
        [P.id]: idBaru,
        [P.nip]: nip,
        [P.nama]: nama,
        [P.role]: peran,
        [P.bidang]: bidang,
      })
      if (gagalProfil) throw gagalProfil

      await refreshDaftarPengguna()
      // Sesi hanya dikembalikan bila konfirmasi email dimatikan; sesi itu melekat
      // pada klien sementara dan ikut hilang bersamanya.
      return { berhasil: true, perluKonfirmasi: !data.session }
    } catch (err) {
      catatError('Gagal menambah pegawai', err)
      return { berhasil: false, pesan: err?.message ?? String(err) }
    }
  }, [refreshDaftarPengguna, catatError])

  // Penghapusan dijalankan Edge Function 'delete-user', yang memegang
  // service_role key di sisi server. Akun auth.users dihapus lebih dulu, lalu
  // baris profiles menyusul lewat ON DELETE CASCADE — sehingga tidak ada akun
  // yatim yang menahan NIP-nya tetap terpakai.
  const hapusPengguna = useCallback(async (id) => {
    try {
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { userId: id },
      })

      // Pada status non-2xx, supabase-js hanya memberi pesan generik dan
      // menyimpan badan respons di error.context. Alasan sebenarnya dibaca dari
      // sana supaya Admin melihat penyebabnya, bukan "non-2xx status code".
      if (error) {
        let pesan = error.message
        try {
          const isi = await error.context?.json()
          if (isi?.error) pesan = isi.error
        } catch { /* biarkan pesan bawaan */ }
        throw new Error(pesan)
      }

      if (!data?.berhasil) throw new Error(data?.error ?? 'Penghapusan tidak dikonfirmasi server.')

      await refreshDaftarPengguna()
      return true
    } catch (err) {
      catatError('Gagal menghapus pengguna', err)
      return false
    }
  }, [refreshDaftarPengguna, catatError])

  const submitReport = useCallback(async ({ iso, keterangan, photos, onProgress }) => {
    if (!profil) return false
    try {
      const lampiran = await unggahBanyakKeCloudinary(photos ?? [], onProgress)
      const { error } = await supabase.from(TABEL.laporanPegawai).insert({
        [LP.pegawai]: profil[P.id],
        [LP.tanggal]: iso,
        [LP.deskripsi]: keterangan ?? '',
        [LP.lampiran]: lampiran,
      })
      if (error) throw error
      await refreshMyReports()
      return true
    } catch (err) {
      catatError('Gagal mengirim laporan', err)
      return false
    }
  }, [profil, refreshMyReports, catatError])

  const updateReport = useCallback(async ({ id, keterangan, photos, onProgress }) => {
    if (!profil) return false
    try {
      const lampiran = await unggahBanyakKeCloudinary(photos ?? [], onProgress)
      const perubahan = { [LP.deskripsi]: keterangan ?? '' }
      if (photos !== undefined) perubahan[LP.lampiran] = lampiran
      const { data, error } = await supabase
        .from(TABEL.laporanPegawai).update(perubahan)
        .eq(LP.id, id).eq(LP.pegawai, profil[P.id]).eq(LP.terkompilasi, false)
        .select()
      if (error) throw error
      if (!data?.length) throw new Error('Laporan sudah dikompilasi Kepala Bidang sehingga tidak dapat diubah.')
      await refreshMyReports()
      return true
    } catch (err) {
      catatError('Gagal memperbarui laporan', err)
      await refreshMyReports()
      return false
    }
  }, [profil, refreshMyReports, catatError])

  const deleteReport = useCallback(async (id) => {
    if (!profil) return false
    const { data, error } = await supabase
      .from(TABEL.laporanPegawai).delete()
      .eq(LP.id, id).eq(LP.pegawai, profil[P.id]).eq(LP.terkompilasi, false)
      .select()
    if (error) { catatError('Gagal menghapus laporan', error); return false }
    if (!data?.length) {
      catatError('Gagal menghapus laporan', new Error('Laporan sudah dikompilasi Kepala Bidang sehingga tidak dapat dihapus.'))
      await refreshMyReports()
      return false
    }
    await refreshMyReports()
    return true
  }, [profil, refreshMyReports, catatError])

  const sendDivisionReport = useCallback(async (rangkuman, tanggal) => {
    if (!profil) return false
    const tanggalLaporan = tanggal ?? todayIso()

    const { error } = await supabase.from(TABEL.laporanBidang).insert({
      [LB.kabag]: profil[P.id],
      [LB.bidang]: profil[P.bidang],
      [LB.tanggal]: tanggalLaporan,
      [LB.rangkuman]: rangkuman,
    })
    if (error) { catatError('Gagal mengirim laporan bidang', error); return false }

    const { data: anggota } = await supabase
      .from(TABEL.profil).select(P.id)
      .eq(P.bidang, profil[P.bidang]).eq(P.role, PERAN.pegawai)
    const idPegawai = (anggota ?? []).map(a => a[P.id])

    if (idPegawai.length) {
      const { error: gagalKunci } = await supabase
        .from(TABEL.laporanPegawai).update({ [LP.terkompilasi]: true })
        .in(LP.pegawai, idPegawai).eq(LP.tanggal, tanggalLaporan)
      if (gagalKunci) catatError('Laporan bidang terkirim, tetapi penguncian laporan staf gagal', gagalKunci)
    }

    await Promise.all([refreshStaffRows(), refreshSentDivisionRows(), refreshDivisionRows()])
    return true
  }, [profil, refreshStaffRows, refreshSentDivisionRows, refreshDivisionRows, catatError])

  useEffect(() => {
    if (!profil) return
    const peran = profil[P.role]
    if (peran === PERAN.pegawai) refreshMyReports()
    if (peran === PERAN.kabag) { refreshStaffRows(); refreshSentDivisionRows() }
    if (peran === PERAN.sekretaris) { refreshDivisionRows(); refreshBidangList() }
    if (peran === PERAN.admin) { refreshDaftarPengguna(); refreshBidangList() }
  }, [profil, refreshMyReports, refreshStaffRows, refreshSentDivisionRows, refreshDivisionRows, refreshBidangList, refreshDaftarPengguna])

  const value = useMemo(() => ({
    user,
    emailAkun,
    role,
    sesiSiap,
    login,
    logout,
    myReports,
    staffRows,
    pegawaiBidang,
    jumlahPegawai,
    sentDivisionRows,
    divisionRows,
    bidangList,
    daftarPengguna,
    statistik,
    errorTerakhir,
    refreshDaftarPengguna,
    tambahPegawai,
    hapusPengguna,
    ubahPassword,
    refreshMyReports,
    refreshStaffRows,
    refreshSentDivisionRows,
    refreshDivisionRows,
    refreshBidangList,
    submitReport,
    updateReport,
    deleteReport,
    sendDivisionReport,
  }), [
    user, emailAkun, role, sesiSiap, login, logout, myReports, staffRows, pegawaiBidang, jumlahPegawai,
    sentDivisionRows, divisionRows, bidangList, daftarPengguna, statistik, errorTerakhir,
    refreshDaftarPengguna, tambahPegawai, hapusPengguna, ubahPassword, refreshMyReports, refreshStaffRows,
    refreshSentDivisionRows, refreshDivisionRows, refreshBidangList, submitReport,
    updateReport, deleteReport, sendDivisionReport,
  ])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
