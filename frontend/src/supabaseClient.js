import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Klien sekali pakai untuk mendaftarkan akun baru.
//
// `signUp` pada klien utama menuliskan sesi akun baru ke localStorage dan
// menggusur sesi Admin yang sedang aktif. Dengan persistSession: false klien ini
// tidak menyentuh penyimpanan sama sekali, sehingga pendaftaran berjalan tanpa
// memindahkan Admin keluar dari halamannya. autoRefreshToken dimatikan agar
// tidak ada timer yang menggantung setelah klien selesai dipakai.
export function buatKlienSementara() {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}

export default supabase
