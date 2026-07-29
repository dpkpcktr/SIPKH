import { useState } from 'react'
import supabase from '../supabaseClient'
import Logo from '../components/Logo'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [memuat, setMemuat] = useState(false)

  const masuk = async (e) => {
    e.preventDefault()
    if (!email || !password || memuat) return
    setError('')
    setMemuat(true)
    const { error: gagal } = await supabase.auth.signInWithPassword({ email, password })
    if (gagal) setError(gagal.message)
    setMemuat(false)
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-5">
      <section className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="h-1.5 bg-gradient-to-r from-navy via-[#315f91] to-gold" />
        <form onSubmit={masuk} className="p-9">
          <div className="mb-8 flex flex-col items-center">
            <Logo className="h-20 w-auto object-contain" />
            <p className="mt-2 text-center text-xs text-slate-500">
              Sistem Informasi Pelaporan Kinerja Harian<br />Dinas PKPCKTR
            </p>
          </div>

          <label className="block text-xs font-bold text-slate-700">
            Email
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="username"
              className="input-official mt-2"
              placeholder="nama@instansi.go.id"
            />
          </label>

          <label className="mt-5 block text-xs font-bold text-slate-700">
            Password
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              className="input-official mt-2"
              placeholder="Masukkan password"
            />
          </label>

          {error && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={!email || !password || memuat}
            className="mt-6 w-full rounded-lg bg-navy py-3 text-sm font-bold text-white transition hover:bg-navy-deep disabled:opacity-45"
          >
            {memuat ? 'Memproses…' : 'Masuk'}
          </button>
        </form>
      </section>
    </main>
  )
}
