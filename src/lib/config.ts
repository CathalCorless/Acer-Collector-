// Email sign-up settings.
//
// The app has no server, so sign-ups are sent to an email-list service
// (Kit, Buttondown, MailerLite, Formspree…). Copy two things from that
// service's "HTML embed" form code:
//   url   – the form's action="…" address
//   field – the name="…" of its email input (Kit uses "email_address",
//           most others use "email")
// Set them here, or as Vercel environment variables NEXT_PUBLIC_SIGNUP_URL
// and NEXT_PUBLIC_SIGNUP_FIELD. While url is empty the sign-up form is hidden.
// Currently connected to Kit form 10309334.
export const SIGNUP = {
  url: process.env.NEXT_PUBLIC_SIGNUP_URL ?? "https://app.kit.com/forms/10309334/subscriptions",
  field: process.env.NEXT_PUBLIC_SIGNUP_FIELD ?? "email_address",
};

// Where the "Send feedback" link goes: a mailto: address
// (e.g. "mailto:you@example.com?subject=Acer%20Collector%20feedback")
// or a form link (Tally, Google Forms…). Hidden while empty.
export const FEEDBACK_URL = process.env.NEXT_PUBLIC_FEEDBACK_URL ?? "";

// Accounts & friends (Supabase). Copy both from Supabase → Project Settings → API:
//   url     – the Project URL (https://xxxx.supabase.co)
//   anonKey – the "anon public" / publishable key. It is designed to be public:
//             the database rules in supabase/schema.sql are what keep data safe.
//             Never put the service_role / secret key here.
// While either is empty, sign-in and Friends are hidden.
export const SUPABASE = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
};
