-- Event forum: tampil di beranda sampai selesai, lalu tersimpan di profil forum (riwayat).
-- STATUS: rancangan. BELUM diterapkan ke database live. Terapkan setelah persetujuan Widodo.

create table public.events (
  id uuid primary key default gen_random_uuid(),
  forum_id uuid not null references public.forums(id) on delete cascade,
  judul text not null check (char_length(judul) between 3 and 200),
  deskripsi text check (char_length(deskripsi) <= 4000),
  tanggal_mulai timestamptz not null,
  tanggal_selesai timestamptz,
  lokasi text check (char_length(lokasi) <= 200),
  tautan text check (tautan is null or tautan ~ '^https://'),
  status text not null default 'draft' check (status in ('draft','terbit')),
  created_at timestamptz not null default now(),
  check (tanggal_selesai is null or tanggal_selesai >= tanggal_mulai)
);

create index events_forum_tanggal_idx on public.events (forum_id, tanggal_mulai desc);

alter table public.events enable row level security;

-- Publik hanya baca event yang sudah terbit. Filter "sudah selesai" dilakukan di front-end.
create policy "event publik baca" on public.events for select to anon, authenticated
  using (status = 'terbit' or public.is_admin());

-- Tulis hanya admin (superadmin). Rencana fase berikutnya: admin forum boleh tulis event miliknya.
create policy "event admin tulis" on public.events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.events from anon;
grant select on public.events to anon;
revoke truncate on public.events from authenticated;
