## Getting Your API Keys

Setup guide for Supabase, Vercel, and Google — Campus Room Booking App

This walks you through every account and key you need before handing the project to Claude Code: Supabase (database + auth), Vercel (hosting), and Google Cloud (Google login + Gmail API for sending emails).

## 1. Supabase — Database & Auth

## Step 1.1 — Create a project

- 1 Go to supabase.com and sign up (GitHub or email login works fine).

- 2 Click "New Project".

- 3 Choose an organization (or create one), give the project a name (e.g. campus-room-booking), set a database password (save this somewhere safe), and pick a region close to you.

- 4 Click "Create new project" and wait 1–2 minutes for it to spin up.

## Step 1.2 — Get your API keys

- 1 In your project, go to Project Settings (gear icon) API.

- 2 Copy the Project URL this is your NEXT_PUBLIC_SUPABASE_URL.

- 3 Copy the anon public key this is your NEXT_PUBLIC_SUPABASE_ANON_KEY.

- 4 Copy the service_role key this is your SUPABASE_SERVICE_ROLE_KEY. Keep this one secret — never expose it in frontend code.

## Step 1.3 — Run the database schema

- 1 Go to the SQL Editor tab in Supabase.

- 2 Paste in the SQL schema from the build brief (rooms, slots, bookings tables) and click Run.

## Step 1.4 — Enable login methods

- 1 Go to Authentication Providers.

- 2 Make sure Email is enabled (it is by default) — this covers Supabase email/password login.

- 3 Find Google in the provider list and toggle it on. You will need a Client ID and Client Secret from Google Cloud (see Section 3 below) — come back to this step after finishing Section 3.

- 4 While in Authentication settings, copy the Callback URL (for OAuth) shown on the Google provider page — you will paste this into Google Cloud in Section 3.

Tip: Supabase's free tier is enough for this project — no credit card required.


## Step 2.1 — Create an account

- 1 Go to vercel.com and sign up — easiest is to sign up with your GitHub account, since Vercel deploys directly from a GitHub repo.

## Step 2.2 — Push your project to GitHub

- 1 Once Claude Code has scaffolded the Next.js app, create a new repository on GitHub.

- 2 Push your project code to that repository (Claude Code can do this for you if you ask it to).

## Step 2.3 — Import the project into Vercel

- 1 In the Vercel dashboard, click Add New Project.

- 2 Select your GitHub repository and click Import.

- 3 Vercel will auto-detect it as a Next.js project — you don't need to change build settings.

## Step 2.4 — Add environment variables

- 1 Before (or after) deploying, go to Project Settings Environment Variables.

- 2 Add every key from the Env Vars list at the end of this guide (Supabase keys, Google OAuth keys, Gmail keys).

- 3 Click Deploy (or redeploy if you added the vars after the first deploy).

Tip: Vercel's free "Hobby" plan is enough for this project — no credit card required.

## 3. Google Cloud — Google Login & Gmail API

## Step 3.1 — Create a Google Cloud project

- 1 Go to console.cloud.google.com and sign in with the Google account you want to send booking emails from (e.g. a college Gmail account).

- 2 Click the project dropdown at the top New Project.

- 3 Name it (e.g. campus-room-booking) and click Create.

## Step 3.2 — Set up the OAuth consent screen

- 1 In the left menu, go to APIs & Services OAuth consent screen.

- 2 Choose External user type and click Create.

- 3 Fill in the app name (e.g. Modern Law College Room Booking), your email as support email, and your email again as developer contact.

- 4 Save and continue through the Scopes and Test Users steps — you can add your own Google account as a test user so you can log in and test before publishing.

## Step 3.3 — Create OAuth credentials (for Google login)

- 1 Go to APIs & Services Credentials.


- 2 Click Create Credentials OAuth client ID.

- 3 Application type: Web application.

- 4 Under Authorized redirect URIs, paste the Supabase callback URL you copied in Step 1.4 (looks like https://<your-project>.supabase.co/auth/v1/callback).

- 5 Click Create. Copy the Client ID and Client Secret shown.

- 6 Go back to Supabase Authentication Providers Google, paste in the Client ID and Client Secret, and save.

## Step 3.4 — Enable the Gmail API (for sending confirmation emails)

- 1 Go to APIs & Services Library, search for Gmail API, and click Enable.

- 2 You can reuse the same OAuth Client ID/Secret from Step 3.3, or create a second one specifically for this — either works.

## Step 3.5 — Generate a Gmail refresh token (one-time setup)

- 1 This is a one-time authorization so the app can send email as your admin Gmail account without you logging in every time.

- 2 The easiest way: use Google's OAuth 2.0 Playground at developers.google.com/oauthplayground.

- 3 Click the gear icon (top right) and check "Use your own OAuth credentials" — enter your Client ID and Client Secret from Step 3.3/3.4.

- 4 On the left, find and select the scope: https://www.googleapis.com/auth/gmail.send

- 5 Click Authorize APIs and sign in with the admin Gmail account you want to send from.

- 6 Click Exchange authorization code for tokens. Copy the Refresh token shown — this is your GMAIL_REFRESH_TOKEN.

Note: Ask Claude Code to walk you through Step 3.5 interactively when you get there — it can help you generate and test the refresh token once your Client ID/Secret are ready.


## 4. Full List of Environment Variables

Once you've completed the steps above, you should have all of these values. Add them to a .env.local file for local development, and to Vercel's Environment Variables settings for production.

| Variable | Where you got it |   |   |
| --- | --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Supabase | Project Settings | API |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Supabase | Project Settings | API |
| SUPABASE_SERVICE_ROLE_KEY | Supabase | Project Settings | API |
| GOOGLE_OAUTH_CLIENT_ID | Google Cloud | Credentials |   |
| GOOGLE_OAUTH_CLIENT_SECRET | Google Cloud | Credentials |   |
| GMAIL_REFRESH_TOKEN | OAuth 2.0 Playground (Step 3.5) |   |   |
| GMAIL_SENDER_EMAIL | The admin Gmail address you authorized |   |   |
| ADMIN_EMAIL | Same as above, or a separate campus email |   |   |

Once all of these are filled in, hand the .env.local file (or just confirm the values are ready) to Claude Code along with the build brief, and it can wire everything up.
