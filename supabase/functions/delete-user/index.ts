// Menghapus pengguna secara tuntas: akun auth.users beserta baris profiles-nya
// (lewat ON DELETE CASCADE). Operasi ini menuntut SUPABASE_SERVICE_ROLE_KEY,
// yang tidak boleh berada di frontend — karena itu dijalankan di Edge Function.
//
// Alur pengamanan:
//   1. Token pemanggil diverifikasi ke GoTrue (bukan hanya di-decode).
//   2. Perannya dibaca ulang dari tabel profiles — klaim di dalam JWT tidak
//      dipercaya, sebab metadata JWT dapat basi atau dimanipulasi.
//   3. Administrator tidak diizinkan menghapus akunnya sendiri.

import { createClient } from 'jsr:@supabase/supabase-js@2'

const KEPALA_CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jawab(isi: unknown, status = 200): Response {
  return new Response(JSON.stringify(isi), {
    status,
    headers: { ...KEPALA_CORS, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: KEPALA_CORS })
  if (req.method !== 'POST') return jawab({ error: 'Metode tidak didukung.' }, 405)

  // Ketiga nilai ini disuntikkan otomatis oleh platform Supabase pada fungsi
  // yang sudah di-deploy; tidak perlu didaftarkan sebagai secret.
  const url = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !anonKey || !serviceRoleKey) {
    return jawab({ error: 'Konfigurasi server tidak lengkap.' }, 500)
  }

  const otorisasi = req.headers.get('Authorization')
  if (!otorisasi) return jawab({ error: 'Token tidak disertakan.' }, 401)

  // Klien beridentitas pemanggil — hanya untuk membuktikan tokennya sah.
  const pemanggilClient = createClient(url, anonKey, {
    global: { headers: { Authorization: otorisasi } },
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: { user: pemanggil }, error: gagalToken } = await pemanggilClient.auth.getUser()
  if (gagalToken || !pemanggil) return jawab({ error: 'Sesi tidak sah.' }, 401)

  // Klien service_role — melewati RLS, dipakai untuk memeriksa peran dan
  // menjalankan penghapusan. Tidak pernah mewarisi identitas pemanggil.
  const admin = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: profil, error: gagalProfil } = await admin
    .from('profiles').select('role').eq('id', pemanggil.id).maybeSingle()
  if (gagalProfil) return jawab({ error: 'Gagal memeriksa peran pemanggil.' }, 500)
  if (profil?.role !== 'admin') {
    return jawab({ error: 'Hanya Administrator yang boleh menghapus pengguna.' }, 403)
  }

  let sasaran: string | undefined
  try {
    const isi = await req.json()
    sasaran = isi?.userId
  } catch {
    return jawab({ error: 'Badan permintaan bukan JSON yang sah.' }, 400)
  }

  if (!sasaran || typeof sasaran !== 'string') {
    return jawab({ error: 'userId wajib disertakan.' }, 400)
  }
  if (sasaran === pemanggil.id) {
    return jawab({ error: 'Administrator tidak dapat menghapus akunnya sendiri.' }, 400)
  }

  const { error: gagalHapus } = await admin.auth.admin.deleteUser(sasaran)
  if (gagalHapus) {
    const takDitemukan = /not found/i.test(gagalHapus.message)
    return jawab({ error: gagalHapus.message }, takDitemukan ? 404 : 400)
  }

  return jawab({ berhasil: true, userId: sasaran })
})
