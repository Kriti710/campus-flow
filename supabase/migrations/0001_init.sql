-- CampusFlow initial schema: profiles, rooms, bookings + RLS + seed data

create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create type user_role as enum ('student', 'faculty', 'admin');
create type room_type as enum ('lecture_hall', 'lab_studio', 'meeting_room', 'moot_court', 'study_pod');
create type room_status as enum ('active', 'maintenance', 'inactive');
create type booking_status as enum ('confirmed', 'cancelled', 'completed');

-- ============ Tables ============

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  role user_role not null default 'student',
  created_at timestamptz not null default now()
);

create table rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  building text,
  capacity int not null,
  room_type room_type not null default 'meeting_room',
  amenities text[] not null default '{}',
  image_url text,
  status room_status not null default 'active',
  created_at timestamptz not null default now()
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  booking_date date not null,
  start_hour smallint not null check (start_hour between 0 and 23),
  end_hour smallint not null check (end_hour > start_hour and end_hour <= 24),
  status booking_status not null default 'confirmed',
  purpose text,
  created_at timestamptz not null default now(),
  during tsrange
);

create index bookings_user_id_idx on bookings (user_id);
create index bookings_room_date_idx on bookings (room_id, booking_date);

-- `during` can't be a generated column: Postgres's tsrange() constructor is not
-- immutable, which generated columns require. A trigger achieves the same result.
create function public.bookings_set_during()
returns trigger
language plpgsql
as $$
begin
  new.during := tsrange(
    new.booking_date::timestamp + (new.start_hour || ' hours')::interval,
    new.booking_date::timestamp + (new.end_hour || ' hours')::interval
  );
  return new;
end;
$$;

create trigger bookings_set_during_trigger
  before insert or update on bookings
  for each row execute procedure public.bookings_set_during();

alter table bookings
  add constraint bookings_no_overlap
  exclude using gist (room_id with =, during with &&) where (status = 'confirmed');

-- ============ Auth trigger: create profile row on signup ============

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============ Helper ============

create function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ============ RLS ============

alter table profiles enable row level security;
alter table rooms enable row level security;
alter table bookings enable row level security;

create policy "profiles: self read" on profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "profiles: self update" on profiles
  for update using (auth.uid() = id or public.is_admin());

create policy "rooms: public read" on rooms
  for select using (true);

create policy "rooms: admin write" on rooms
  for insert with check (public.is_admin());

create policy "rooms: admin update" on rooms
  for update using (public.is_admin());

create policy "rooms: admin delete" on rooms
  for delete using (public.is_admin());

create policy "bookings: owner or admin read" on bookings
  for select using (auth.uid() = user_id or public.is_admin());

create policy "bookings: owner insert" on bookings
  for insert with check (auth.uid() = user_id);

create policy "bookings: owner or admin update" on bookings
  for update using (auth.uid() = user_id or public.is_admin());

-- ============ Seed rooms (matches the Stitch mockups) ============

insert into rooms (name, description, building, capacity, room_type, amenities, image_url, status) values
('Moot Court A', 'Authentic courtroom setup designed for appellate advocacy practice and mock trials.', 'Law Building', 50, 'moot_court', array['High-Speed WiFi','AV System','Climate Control'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuDlCM_O3k6ines-e0IWduX-meH5BY0LadzOill1_lSUwORgS2I320pUtKWyBZW9WhDaZRf90hRGIqiuV9XWfu8WFrb69D36q8_0yMfYBG7LcgxDdDSOptw3NMiFIdcZIlWAEbXRGDCwRz0E6xPxjhBavrR0Ju9vn7oaD_rNNLB-mue9ctDAxiz0FgaRT82W5x1s2JFYH9ejQYXtgj2fTBCwA6G35eXT93fkGHZ_XHIewytssx7KPJMm', 'active'),
('Executive Seminar Hall', 'Tiered seating lecture hall equipped with dual projection and integrated microphone systems.', 'Main Building', 120, 'lecture_hall', array['Enterprise WiFi','Dual Projectors','PA System'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuDrUEh_XSQz2INVjZFwlOkeeRXbM1Ye0hhuMr5jelH3oIj53J5Dg56tTWYmcu0B-M42DTogAQSk9fh7qBXQnShdWpGogTR9xs2x2W_F5I15OGKEgWZ69Ae0mHStrQbqsOfKHnOJA6HiicCcwbpYxqs_tb9EDCUIjesKWNMKWOqZKOewNxpmx12o7o4BbAiDxNE2h5Bz6myuB-KhiG6xbx22sc_aSOEdjqzjep_b3IvX1mSGz--77CWS', 'active'),
('Library Study Pod 4', 'Soundproofed collaborative space ideal for small group study sessions and case preparations.', 'Library', 6, 'study_pod', array['Eduroam','Smart Display','Soundproof'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuAp5XlEdlcrGE3qeVovBbSw8Y__wLgXVxm1eQCGy_gV1Rb3mcJxROQHkimaKyqCUM_SMh9p8ZlqOpsh3D-BGa6Bi9cPWEVNWK1-505R3v2SohQPP4uoBVN0892UVBe_oCVkJChNU4tq4vOKW49u3JfSUSCF-QrksY4n4AI_jrYJutNuxkPP85em6WzXfPSEJYpv3lTHFThWOv8TZHJh8BNdbF35cgSCz3h7dn1Et9dU11xVx47R_e1m', 'active'),
('Auditorium 101', 'Premium tiered lecture theater equipped with dual 4K projectors and lecture capture capabilities.', 'Main Building', 150, 'lecture_hall', array['Video Conf','Accessible'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4bhasBMqYUrcgWcYiEjL66fC4Pm2JQMAO6sZKRMXNTPYygIl7jXaUzefM1HaAyjSvNZjD-ATZXxKPiLwCtJBp1pUtOZkgVFOpUWMhCeSx_sXdzQkIoGBSoLTt766_oE8gR_5PG0Xoa1WndK0Sg6D86kSIEiDsYM3fPessvcMxh8GBsUjzuKC-jSZCeSFNQ5R1yWmf-CEmS5yl4uAIdS4Bo1wY9NELxosltcLh2jk_ITngekcbAnRv', 'active'),
('Seminar Room 3B', 'Flexible collaborative space with movable furniture and interactive smart boards on three walls.', 'Main Building', 60, 'meeting_room', array['Smart Board','Floor Power'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuBEidC3Tw8VBhSaer_spDD7-v5e67IOfu2aVKE-Tvdb6x03ibXHmguilMQY6GYSaizixnES8R1ZIjYXmDe2NlHVxQ3NMPXg8Rmllfjccb75THq0sNSuMU9RpxXSnymX0ul-2eDLahbfc9TgauKN_OvSHvYB3CfYoJxdqKweayIRInML5hTkj_cPHHRyNTV9DYNRjxNI15ZaQhQMoC4Duk2PUAosKTbdw9Jf2Zq8w6_TonnFtwtzbYx7', 'active'),
('Main Hall - North', 'Historic main hall suitable for large lectures and guest speaker events. Fixed seating.', 'Heritage Wing', 250, 'lecture_hall', array['PA System'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuA-mm6IEKjCs6adLrPAybEu06RwksYLxo8EtiveKXYp_MQfC4Km13VGe1PNEgwarhjzmd_R2jwNEiUg3mqG1MHgbfftWl-xK6jiJvIqY_Z1kATshREu8QrxxEzHLpYPoOuNjbtvvEUVvfdzneae2yFLX44RXJ0AO0N-0risS7MZx9Bh6QZR44ONfcy3NUDN-CZ4b2XBbLUEcIrFznwRa6KFCMppFXfLWNa_58p0VkkP2eoQpst35BGM', 'active'),
('Lecture Hall A', 'Bright, modern lecture hall with tiered seating and a large projection screen.', 'Science Building', 150, 'lecture_hall', array['A/V','WiFi'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuBW1uVuVjfGJ492ftavVG1-CQw4w752riyzbt09dqKKyDY09qggjuJGsd_1QF6iuzboD8WJoLvGotnTNLMV8VvtGgDygCgqv2Y7A01d0EdOaFVG_FsOwvB3RJviL9frGgKI4e5lfrQRAoC0PwCktYFS_bheFKGqGxFlYMGFRDy3MzSCHANSUm1qUq7lXeKdSoN4K0BpqenDRbwHKqVB9usFEYIFqX12lDNPCQb5MpxQUaVVo04Vbw7b', 'active'),
('Seminar Room 204', 'Small seminar room with an oval table, ergonomic chairs, and a full whiteboard wall.', 'Admin Center', 25, 'meeting_room', array['Smart Board'], 'https://lh3.googleusercontent.com/aida-public/AB6AXuA0Ln19R21lPo1Eg3rLnlBT_2tNB9MjjZP6Oi3G_Q0j3Eh679AYj-G9jlYmsVdubwUtNtVWw1jgktaTisc32h7IEZ3K21fe4Kt-HKn2fVVknDy4n43ZMOyBH_ggB8ATVpKL75l58g4ULr6uymH8_x464-oeSTHf11k7-6I0Ispcu-Axrh2CyfTYnkOYlIbyuR3kTZqjSHQl4ZV5p3LqkC4fLMWms2FFkwEZrW34lGPezlDxpfhJ87X0', 'active'),
('Lab 1B', 'Equipped science lab space, currently under scheduled maintenance.', 'Science Building', 40, 'lab_studio', array['Equipment'], null, 'maintenance');
