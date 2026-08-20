# CampusFlow

Campus room booking app for Modern Law College — Next.js (App Router) + Supabase.

## Stack

- Next.js 16, TypeScript, Tailwind CSS v4 (design tokens in `app/globals.css`, ported from the Stitch "Academic Professional" design system)
- Supabase: Postgres + Auth (email/password + Google) + Row Level Security
- Deployed on Vercel

## Local development

```bash
npm install
cp .env.local.example .env.local   # already filled in for the campusflow Supabase project
npm run dev
```

## Features

- Public landing page with featured rooms
- Email/password signup & login (Google login wired, needs Google Cloud credentials — see `setup_guide.md`)
- **Find a Room**: filter by date, room type, minimum capacity
- **Room detail**: hourly slot picker (7am–9pm), instant-confirm booking, double-booking prevented at the database level (Postgres exclusion constraint)
- **My Bookings**: upcoming bookings + history, cancel
- **Admin dashboard** (`/admin`, requires `role = 'admin'` in `profiles`): stat overview, room inventory CRUD, user role management, booking reports

## Database

Schema lives in `supabase/migrations/0001_init.sql` (already applied to the live project). Tables: `profiles`, `rooms`, `bookings`. RLS is enabled on all three; admins are users with `profiles.role = 'admin'`.

To promote a user to admin after they've signed up:

```sql
update profiles set role = 'admin' where email = 'someone@example.com';
```

## Environment variables

See `.env.local.example`. `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are public by design and are also committed in `.env.production` for the Vercel build. The Gmail-related variables are optional — booking emails are silently skipped until they're set (see `setup_guide.md` sections 3.4–3.5).

Google login itself is configured in the Supabase dashboard (Authentication → Providers → Google), not via env vars.
