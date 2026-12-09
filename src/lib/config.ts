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
export const SIGNUP = {
  url: process.env.NEXT_PUBLIC_SIGNUP_URL ?? "",
  field: process.env.NEXT_PUBLIC_SIGNUP_FIELD ?? "email",
};
