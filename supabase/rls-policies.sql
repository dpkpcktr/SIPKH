-- ============================================================================
-- SIPKH — Row Level Security
-- Jalankan seluruh berkas ini di Supabase SQL Editor. Idempoten: aman diulang.
--
-- Model akses:
--   profiles         baca semua (authenticated) · ubah baris sendiri
--                    tambah: baris sendiri, atau oleh admin
--   laporan_pegawai  pegawai  : baca/tambah/ubah/hapus milik sendiri
--                              (ubah & hapus hanya selama is_compiled = false)
--                    kabag    : baca laporan pegawai sebidang, ubah is_compiled
--                    sekretaris/lain: TIDAK punya akses
--   laporan_bidang   sekretaris: baca semua
--                    kabag    : baca bidang sendiri, tambah untuk bidang sendiri
-- ============================================================================


-- ---------------------------------------------------------------------------
-- 0. Aktifkan RLS
-- ---------------------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.laporan_pegawai enable row level security;
alter table public.laporan_bidang  enable row level security;


-- ---------------------------------------------------------------------------
-- 1. Fungsi bantu
--
-- SECURITY DEFINER dipakai supaya pembacaan profil pemanggil tidak ikut
-- dievaluasi oleh kebijakan RLS profiles — inilah yang mencegah rekursi tak
-- berujung ketika kebijakan tabel lain perlu tahu peran/bidang pemanggil.
-- STABLE membuat hasilnya di-cache selama satu perintah, jadi tidak dieksekusi
-- ulang untuk setiap baris.
-- ---------------------------------------------------------------------------
create or replace function public.peran_saya()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.bidang_saya()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select bidang from public.profiles where id = auth.uid()
$$;

revoke all on function public.peran_saya()  from public, anon;
revoke all on function public.bidang_saya() from public, anon;
grant execute on function public.peran_saya()  to authenticated;
grant execute on function public.bidang_saya() to authenticated;


-- ---------------------------------------------------------------------------
-- 2. profiles
-- ---------------------------------------------------------------------------
drop policy if exists "profiles: baca semua"        on public.profiles;
drop policy if exists "profiles: ubah baris sendiri" on public.profiles;
drop policy if exists "profiles: tambah"            on public.profiles;
drop policy if exists "profiles: hapus oleh admin"  on public.profiles;

-- Dibutuhkan lintas peran: Kabag perlu nama/NIP stafnya, Sekretaris perlu nama
-- Kepala Bidang, Admin perlu seluruh daftar. Tidak ada kolom rahasia di sini
-- (password ada di auth.users, bukan di tabel ini).
create policy "profiles: baca semua"
on public.profiles for select
to authenticated
using (true);

create policy "profiles: ubah baris sendiri"
on public.profiles for update
to authenticated
using  (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Dua jalur signUp di tambahPegawai() harus sama-sama lolos:
--   konfirmasi email AKTIF  → insert dijalankan oleh sesi admin
--   konfirmasi email MATI   → sesi admin tergusur, insert oleh akun baru sendiri
create policy "profiles: tambah"
on public.profiles for insert
to authenticated
with check (
  id = (select auth.uid())
  or public.peran_saya() = 'admin'
);

create policy "profiles: hapus oleh admin"
on public.profiles for delete
to authenticated
using (public.peran_saya() = 'admin');


-- ---------------------------------------------------------------------------
-- 3. laporan_pegawai
-- ---------------------------------------------------------------------------
drop policy if exists "lp: pegawai baca milik sendiri"   on public.laporan_pegawai;
drop policy if exists "lp: kabag baca sebidang"          on public.laporan_pegawai;
drop policy if exists "lp: pegawai tambah milik sendiri" on public.laporan_pegawai;
drop policy if exists "lp: pegawai ubah sebelum rekap"   on public.laporan_pegawai;
drop policy if exists "lp: kabag kunci rekap"            on public.laporan_pegawai;
drop policy if exists "lp: pegawai hapus sebelum rekap"  on public.laporan_pegawai;

create policy "lp: pegawai baca milik sendiri"
on public.laporan_pegawai for select
to authenticated
using (pegawai_id = (select auth.uid()));

create policy "lp: kabag baca sebidang"
on public.laporan_pegawai for select
to authenticated
using (
  public.peran_saya() = 'kabag'
  and exists (
    select 1 from public.profiles p
    where p.id = laporan_pegawai.pegawai_id
      and p.bidang = public.bidang_saya()
  )
);

-- Inti penambalan celah lama: pegawai_id dipaksa sama dengan pemanggil,
-- sehingga tidak ada lagi laporan yang bisa dibuat atas nama orang lain.
create policy "lp: pegawai tambah milik sendiri"
on public.laporan_pegawai for insert
to authenticated
with check (
  pegawai_id = (select auth.uid())
  and public.peran_saya() = 'pegawai'
);

create policy "lp: pegawai ubah sebelum rekap"
on public.laporan_pegawai for update
to authenticated
using  (pegawai_id = (select auth.uid()) and is_compiled = false)
with check (pegawai_id = (select auth.uid()));

create policy "lp: kabag kunci rekap"
on public.laporan_pegawai for update
to authenticated
using (
  public.peran_saya() = 'kabag'
  and exists (
    select 1 from public.profiles p
    where p.id = laporan_pegawai.pegawai_id
      and p.bidang = public.bidang_saya()
  )
)
with check (
  public.peran_saya() = 'kabag'
  and exists (
    select 1 from public.profiles p
    where p.id = laporan_pegawai.pegawai_id
      and p.bidang = public.bidang_saya()
  )
);

create policy "lp: pegawai hapus sebelum rekap"
on public.laporan_pegawai for delete
to authenticated
using (pegawai_id = (select auth.uid()) and is_compiled = false);


-- ---------------------------------------------------------------------------
-- 4. laporan_bidang
-- ---------------------------------------------------------------------------
drop policy if exists "lb: sekretaris baca semua"   on public.laporan_bidang;
drop policy if exists "lb: kabag baca bidang sendiri" on public.laporan_bidang;
drop policy if exists "lb: kabag tambah bidang sendiri" on public.laporan_bidang;

create policy "lb: sekretaris baca semua"
on public.laporan_bidang for select
to authenticated
using (public.peran_saya() = 'sekretaris');

create policy "lb: kabag baca bidang sendiri"
on public.laporan_bidang for select
to authenticated
using (
  public.peran_saya() = 'kabag'
  and bidang = public.bidang_saya()
);

create policy "lb: kabag tambah bidang sendiri"
on public.laporan_bidang for insert
to authenticated
with check (
  public.peran_saya() = 'kabag'
  and kabag_id = (select auth.uid())
  and bidang = public.bidang_saya()
);

-- Sengaja tanpa kebijakan UPDATE/DELETE: laporan bidang yang sudah dikirim
-- bersifat final. Tanpa kebijakan, kedua operasi tertolak otomatis.


-- ---------------------------------------------------------------------------
-- 5. Pembatas kolom untuk Kepala Bidang
--
-- RLS bekerja pada tingkat BARIS, bukan kolom — kebijakan "lp: kabag kunci
-- rekap" di atas secara teknis mengizinkan Kabag mengubah deskripsi maupun
-- lampiran stafnya. Supabase menjalankan semua pengguna login sebagai satu role
-- `authenticated`, jadi GRANT per kolom tidak bisa membedakan Kabag dari
-- Pegawai. Trigger inilah penegak sebenarnya.
-- ---------------------------------------------------------------------------
create or replace function public.jaga_kolom_laporan_pegawai()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Trigger tetap berjalan untuk service_role dan SQL Editor, yang keduanya
  -- melewati RLS. Tanpa pengecualian ini, perbaikan data manual ikut terblokir.
  if auth.uid() is null then
    return new;
  end if;

  -- Pemilik laporan bebas menyunting isinya; batasannya sudah diatur RLS.
  if new.pegawai_id = auth.uid() then
    return new;
  end if;

  -- Aktor lain (Kepala Bidang) hanya boleh menyentuh is_compiled.
  if new.pegawai_id     is distinct from old.pegawai_id
  or new.tanggal        is distinct from old.tanggal
  or new.deskripsi      is distinct from old.deskripsi
  or new.lampiran_urls  is distinct from old.lampiran_urls then
    raise exception 'Kepala Bidang hanya boleh mengubah kolom is_compiled.';
  end if;

  return new;
end;
$$;

drop trigger if exists jaga_kolom_laporan_pegawai on public.laporan_pegawai;
create trigger jaga_kolom_laporan_pegawai
  before update on public.laporan_pegawai
  for each row execute function public.jaga_kolom_laporan_pegawai();


-- ---------------------------------------------------------------------------
-- 6. Verifikasi
-- ---------------------------------------------------------------------------
-- RLS aktif di ketiga tabel?
select relname, relrowsecurity
from pg_class
where relnamespace = 'public'::regnamespace
  and relname in ('profiles', 'laporan_pegawai', 'laporan_bidang');

-- Daftar kebijakan terpasang (harusnya 13 baris).
select tablename, policyname, cmd
from pg_policies
where schemaname = 'public'
order by tablename, cmd, policyname;
