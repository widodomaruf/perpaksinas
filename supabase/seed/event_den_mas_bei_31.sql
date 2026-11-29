-- Seed event: DEN MAS BEI #31 (Forum PAK SIJI DIY). Jalankan setelah migrasi 0004 diterapkan.
-- STATUS: belum dijalankan ke database live. Tanggal selesai dikosongkan karena belum ada jadwal resmi.
insert into public.events (forum_id, judul, deskripsi, tanggal_mulai, tanggal_selesai, lokasi, tautan, status)
select
  f.id,
  'DEN MAS BEI #31 – Road to Hakordia 2026: Peran dan Kontribusi PAKSI dalam Mendukung Edukasi Antikorupsi',
  'Diskusi Enak Masyarakat Berintegritas menyambut Hari Antikorupsi Sedunia 2026. Narasumber dari KOMPAK API Jateng, Inspektorat DIY, PAK-SIJI DIY, dan PAKSI API Banten. Meeting ID Zoom: 972 7934 3583, passcode: masbei26.',
  timestamptz '2026-12-01 08:00:00+07',
  null,
  'Aula Sidomukti Lt.4 Inspektorat DIY, serta daring via Zoom dan YouTube PAK SIJI DIY',
  'https://linktr.ee/paksiji_diy',
  'terbit'
from public.forums f
where f.slug = 'pak-siji-diy';
