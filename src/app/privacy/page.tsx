import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy · Acer Collector" };

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl space-y-5 text-sm leading-relaxed">
      <PageHeader title="Privacy notice" />

      <section>
        <h2 className="mb-1 font-serif text-lg">Your collection stays on your device</h2>
        <p>
          The trees, photos, care logs, reminders and wishlist you add are stored only in your web browser on the device
          you use. They are never uploaded to us or to anyone else. Clearing your browser&rsquo;s site data deletes them,
          so use <em>Settings → Download backup</em> to keep a copy.
        </p>
      </section>

      <section>
        <h2 className="mb-1 font-serif text-lg">Weather (optional)</h2>
        <p>
          If you set a weather location, it is saved on your device. To fetch your forecast, its coordinates (or the
          town name you search for) are sent to{" "}
          <a href="https://open-meteo.com" className="text-maple underline" target="_blank" rel="noreferrer">Open-Meteo</a>,
          a weather service. We don&rsquo;t receive or store your location.
        </p>
      </section>

      <section>
        <h2 className="mb-1 font-serif text-lg">Email list (optional)</h2>
        <p>
          If you choose to join the email list, your email address is sent to the email-list service we use to store it
          and send messages. We use it only to send news about Acer Collector, such as new features and early access to
          paid features. We don&rsquo;t sell or share it. Every email has an unsubscribe link, and you can ask for your
          address to be deleted at any time by replying to any email from us.
        </p>
      </section>

      <section>
        <h2 className="mb-1 font-serif text-lg">Accounts &amp; friends (optional)</h2>
        <p>
          You can use the app without an account. If you create one, your email address, a hashed password, your
          username and optional display name are stored with our database provider, Supabase. Other signed-in users
          can find you by username. If sharing is on, the basic details of your trees (cultivar, species, nickname,
          how it&rsquo;s grown, height and year acquired) are uploaded so the friends you accept can see them. Prices,
          notes, locations, care logs and photos are never uploaded. You can turn sharing off, or delete your account
          and everything linked to it, any time from the Account page.
        </p>
      </section>

      <section>
        <h2 className="mb-1 font-serif text-lg">Hosting</h2>
        <p>
          Like any website, our hosting provider may keep standard technical logs (such as IP addresses) to run and
          protect the service. We use Vercel Web Analytics to count page views. It uses no cookies, doesn&rsquo;t
          identify you, and only tells us things like how many people visited and which pages they used.
        </p>
      </section>
    </div>
  );
}
