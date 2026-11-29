-- Poster event (path relatif di repo atau URL). Diterapkan ke live sebagai "event_poster".
alter table public.events add column poster_url text check (poster_url is null or char_length(poster_url) <= 500);
update public.events set poster_url = 'assets/events/den-mas-bei-31.webp' where judul like 'DEN MAS BEI #31%';
