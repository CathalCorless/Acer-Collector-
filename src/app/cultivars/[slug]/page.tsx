import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Card } from "@/components/ui";
import { CULTIVARS, SIZE_GUIDE, cultivarSlug, findBySlug } from "@/lib/cultivars";
import { careGuide, cultivarPath, faqs, similar } from "@/lib/cultivarGuide";
import { SITE_URL } from "@/lib/site";
import { estimateValue } from "@/lib/value";
import { CultivarActions } from "./CultivarActions";

export const dynamicParams = false;

export function generateStaticParams() {
  return CULTIVARS.map((c) => ({ slug: cultivarSlug(c.name) }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = findBySlug((await params).slug);
  if (!c) return {};
  const title = `'${c.name}' Japanese maple: care, size & autumn colour`;
  const description = `${c.species} '${c.name}': ${c.notes} Size: ${c.size.toLowerCase()} (${SIZE_GUIDE[c.size]}). Autumn: ${c.autumn.toLowerCase()}. Free care guide.`;
  return {
    title: `${title} · Acer Collector`,
    description,
    alternates: { canonical: cultivarPath(c) },
    openGraph: { title, description, url: cultivarPath(c), type: "article" },
  };
}

export default async function CultivarPage({ params }: Props) {
  const c = findBySlug((await params).slug);
  if (!c) notFound();

  const guide = careGuide(c);
  const questions = faqs(c);
  const related = similar(c);
  const small = estimateValue({ cultivar: c.name, heightCm: 60, planting: "Container" })!;
  const big = estimateValue({ cultivar: c.name, heightCm: 120, planting: "Container" })!;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Cultivars", item: `${SITE_URL}/cultivars/` },
      { "@type": "ListItem", position: 2, name: c.name, item: `${SITE_URL}${cultivarPath(c)}` },
    ],
  };

  return (
    <article className="max-w-3xl space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, "\\u003c") }} />

      <Link href="/cultivars/" className="text-sm text-muted hover:text-ink">← All cultivars</Link>

      <header>
        <h1 className="font-serif text-4xl text-ink">&lsquo;{c.name}&rsquo; Japanese maple</h1>
        <p className="mt-1 italic text-muted">{c.species} &lsquo;{c.name}&rsquo;</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge tone="green">{c.group}</Badge>
          <Badge>{c.habit}</Badge>
          <Badge>{c.size} · {SIZE_GUIDE[c.size]}</Badge>
        </div>
        <p className="mt-4 text-lg">{c.notes}</p>
      </header>

      <CultivarActions name={c.name} species={c.species} />

      <Card>
        <h2 className="mb-3 font-serif text-2xl">Colour through the year</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["🌸", "Spring", c.spring],
            ["☀️", "Summer", c.summer],
            ["🍁", "Autumn", c.autumn],
            ["❄️", "Winter", c.winter ?? (c.group === "Coloured bark" ? "Coloured bark" : "Bare branches")],
          ].map(([icon, season, colour]) => (
            <div key={season} className="rounded-lg bg-paper p-3">
              <p className="text-xs uppercase tracking-wide text-muted">{icon} {season}</p>
              <p className="mt-1 font-medium">{colour}</p>
            </div>
          ))}
        </div>
      </Card>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">How to grow &lsquo;{c.name}&rsquo;</h2>
        {guide.map((s) => (
          <Card key={s.title}>
            <h3 className="mb-2 font-serif text-lg">{s.icon} {s.title}</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </Card>
        ))}
      </section>

      <Card>
        <h2 className="font-serif text-2xl">💶 How much does it cost?</h2>
        <p className="mt-2 text-sm">
          A rough guide to nursery prices: a 60 cm tree is about <b>€{small.retail[0]}–{small.retail[1]}</b>, and a 120 cm tree about{" "}
          <b>€{big.retail[0]}–{big.retail[1]}</b>. Prices vary a lot by nursery, shape and pot size.
        </p>
        <Link href="/value/" className="mt-2 inline-block text-sm text-maple hover:underline">Work out what your tree is worth →</Link>
      </Card>

      <section>
        <h2 className="mb-3 font-serif text-2xl">Common questions</h2>
        <div className="divide-y divide-line rounded-xl border border-line bg-card">
          {questions.map((f) => (
            <details key={f.q} className="p-4">
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <Card className="bg-paper">
        <h2 className="font-serif text-lg">Something wrong with your tree?</h2>
        <p className="mt-1 text-sm">Brown edges, black new leaves or sticky shoots? Our <Link href="/problems/" className="text-maple underline">problem checker</Link> suggests the likely cause and what to do.</p>
      </Card>

      <section>
        <h2 className="mb-3 font-serif text-2xl">Similar maples</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {related.map((r) => (
            <Link key={r.name} href={cultivarPath(r)} className="rounded-xl border border-line bg-card p-4 transition hover:border-maple/40">
              <p className="font-serif text-lg">&lsquo;{r.name}&rsquo;</p>
              <p className="text-xs text-muted">{r.group} · {r.size} · autumn: {r.autumn.toLowerCase()}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
