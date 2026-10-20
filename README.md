# Agentic AI Certification · October Cohort · Group 27

A private, mobile-first cohort project hub built with React, Vite, TypeScript, and Supabase. The public page deliberately contains no member names, contact details, private links, or project records. Authenticated members share live Supabase data; demo mode is clearly labeled and stored only in the current browser.

## Local development

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without valid Supabase variables, use **Open safe demo** on the sign-in screen. Demo changes use `localStorage`; they are not shared, durable across devices, or written to Supabase.

## Exact environment variables

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_AUTH_REDIRECT_URL=
VITE_DISCORD_URL=
VITE_GOOGLE_DRIVE_URL=
VITE_GITHUB_URL=
VITE_GOOGLE_CALENDAR_URL=
VITE_ZOOM_URL=
```

Only the Supabase URL and anonymous/publishable key belong in the browser. **Never add a Supabase service-role key to a `VITE_` variable.** Set `VITE_AUTH_REDIRECT_URL` to the exact public app origin when auth callbacks must return to a different origin than the page serving the app; when empty, it defaults to `window.location.origin`. Empty external-link variables render an honest “Not set” placeholder.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor**, paste and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql). This creates tasks, decisions, meetings, resources, polls, and private team-member tables and enables RLS.
3. Run [`supabase/migrations/002_email_allowlist.sql`](supabase/migrations/002_email_allowlist.sql). This creates the private six-person email allowlist and replaces the broad authenticated policies with allowlist-enforced CRUD policies.
4. Run [`supabase/migrations/003_links.sql`](supabase/migrations/003_links.sql). This adds the shared links table, allowlist-protected CRUD policies, and the two initial cohort links.
5. Copy the Project URL and anonymous/publishable key from **Project Settings → API** into `.env.local`.
6. For the private member-workspace data, run [`supabase/seed.sql`](supabase/seed.sql). It contains the current six-member roster and must not be exposed publicly.
7. Restart the dev server after changing environment variables.

The RLS policies deny all workspace access to anonymous users and to authenticated users whose JWT email is not an active entry in `allowed_members`. Approved authenticated members can use the six workspace tables. The allowlist itself has no authenticated read policy and should be maintained only through a trusted service-role operation or the Supabase dashboard. The Supabase `service_role` retains its normal RLS bypass for trusted backend and administrative work; never expose that key in the browser.

## Google OAuth setup

1. In Google Cloud Console, create an OAuth 2.0 Web client and configure the consent screen.
2. Add the Supabase callback shown under **Supabase → Authentication → Providers → Google** (normally `https://YOUR_PROJECT.supabase.co/auth/v1/callback`) as an authorized redirect URI in Google.
3. Add the Google client ID and secret to the Supabase Google provider and enable it.
4. Under **Authentication → URL Configuration**, set the production Site URL and add `http://localhost:5173/**` plus the Vercel production URL to Redirect URLs.

## Email magic-link setup

1. Enable **Email** under **Authentication → Providers**.
2. Decide whether email confirmation is required. Configure custom SMTP for production deliverability; Supabase's default mailer is rate-limited and intended for evaluation.
3. Add `http://localhost:5173/**`, Vercel preview patterns if desired, and the exact production URL under **Authentication → URL Configuration → Redirect URLs**.
4. Customize the magic-link email in **Authentication → Email Templates**. Test expiry and redirect behavior before inviting members.

## Vercel deployment (do not deploy from this repository session)

1. Push this directory to a private Git repository and import it in Vercel.
2. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
3. Add every required environment variable above in **Project Settings → Environment Variables**. Apply credentials to Preview and Production as appropriate.
4. Deploy, then add the final Vercel domain to Supabase Auth's Site URL/Redirect URLs and Google OAuth's allowed JavaScript origins if used.
5. Verify public privacy in an incognito window, then sign in and verify that a task changed in one browser appears in a second authenticated browser.

`public/_redirects` supports SPA routing on compatible hosts. `robots.txt`, HTML metadata, and `X-Robots-Tag` headers request no indexing. These controls reduce discovery; authentication and RLS are the actual privacy boundary.

## Discord recommendation

Create a private server with a minimal channel set: `#announcements`, `#project-room`, `#decisions`, `#resources`, and one voice channel. Restrict invite creation to admins, use expiring invites, require 2FA for moderators, and avoid pasting secrets or personal data into channels. Put the invite/channel URL in `VITE_DISCORD_URL`; remember that any `VITE_` value is visible in the built client.

## Lifecycle and archive

At cohort close, export the Supabase tables, meeting notes, and key decisions; transfer durable artifacts to their long-term owner; revoke temporary access and OAuth users as appropriate; then archive or remove project files to reclaim **GYST-Now Drive** space. Confirm ownership before deleting anything. Keep this repository and migration as the reproducible project record.

## Commands

```bash
npm run check  # TypeScript + ESLint
npm run build  # production bundle
```

## Security notes

- Public UI, anonymous database access, and authenticated non-member access expose no private records.
- Do not commit `.env.local`; it is ignored.
- Workspace CRUD requires both an authenticated Supabase session and an active matching email in `allowed_members`.
- Treat external URLs as discoverable client configuration, not secrets.
- Team seed details are rendered only in the member/demo workspace; keep the directory and its Supabase table private.
