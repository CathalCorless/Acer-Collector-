# Accounts & friends setup (Supabase)

1. Create a free project at supabase.com.
2. SQL Editor → New query → paste `schema.sql` → Run.
3. Authentication → Sign In / Providers → Email: turn **off** "Confirm email"
   (the built-in email service only sends a few emails per hour), or connect your own SMTP.
4. Authentication → URL Configuration: set Site URL to the live app address and add
   `https://<your-app>/account/` to Redirect URLs (used by password-reset emails).
5. Project Settings → API: copy the Project URL and the anon/publishable key into
   `src/lib/config.ts` (or Vercel env vars `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Never use the service_role/secret key.
