"use client";

import Link from "next/link";
import { useState } from "react";
import { CurrencySelect, EstimateResult, collectionValue } from "@/components/ValueCard";
import { Card, Field, PageHeader, inputClass } from "@/components/ui";
import { CULTIVARS } from "@/lib/cultivars";
import { useStore } from "@/lib/hooks";
import type { Planting } from "@/lib/types";
import { CONDITIONS, estimateValue, range, useCurrency, type Condition } from "@/lib/value";

export default function ValuePage() {
  const currency = useCurrency();
  const { items: trees } = useStore("trees");
  const [cultivar, setCultivar] = useState("");
  const [height, setHeight] = useState("");
  const [unit, setUnit] = useState<"cm" | "ft">("cm");
  const [planting, setPlanting] = useState<Planting>("Container");
  const [condition, setCondition] = useState<Condition>("Good");

  const h = parseFloat(height);
  const heightCm = Number.isFinite(h) && h > 0 ? (unit === "ft" ? Math.round(h * 30.48) : h) : undefined;
  const estimate = cultivar.trim() ? estimateValue({ cultivar, heightCm, planting, condition }) : null;

  const total = collectionValue(trees);
  const missing = trees.filter((t) => !t.heightCm);

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="What's it worth?" subtitle="A rough price guide for Japanese maples." action={<CurrencySelect />} />

      <Card>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Cultivar">
            <input className={inputClass} list="value-cultivars" value={cultivar} onChange={(e) => setCultivar(e.target.value)} placeholder="e.g. Bloodgood" />
            <datalist id="value-cultivars">
              {CULTIVARS.map((c) => <option key={c.name} value={c.name} />)}
            </datalist>
          </Field>
          <Field label="Height">
            <span className="flex gap-2">
              <input className={inputClass} type="number" inputMode="decimal" min="0" value={height} onChange={(e) => setHeight(e.target.value)} placeholder={unit === "cm" ? "e.g. 90" : "e.g. 3"} />
              <select className={`${inputClass} w-auto`} value={unit} onChange={(e) => setUnit(e.target.value as "cm" | "ft")} aria-label="Height unit">
                <option value="cm">cm</option>
                <option value="ft">ft</option>
              </select>
            </span>
          </Field>
          <Field label="Grown as">
            <select className={inputClass} value={planting} onChange={(e) => setPlanting(e.target.value as Planting)}>
              <option>Container</option>
              <option>In ground</option>
              <option>Bonsai</option>
            </select>
          </Field>
          <Field label="Condition">
            <select className={inputClass} value={condition} onChange={(e) => setCondition(e.target.value as Condition)}>
              {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
        <div className="mt-4">
          {estimate ? (
            <EstimateResult estimate={estimate} />
          ) : (
            <p className="text-sm text-muted">Enter a cultivar and height to see an estimate. Don&rsquo;t know the cultivar? Try <Link href="/identify/" className="text-maple underline">Identify</Link>, or type &ldquo;seedling&rdquo;.</p>
          )}
        </div>
      </Card>

      {trees.length > 0 && (
        <Card>
          <h2 className="font-serif text-xl">Your collection</h2>
          {total.counted > 0 ? (
            <p className="mt-1 text-sm">
              Your {total.counted} {total.counted === 1 ? "tree is" : "trees are"} worth roughly{" "}
              <b className="text-maple">{range(total.retail, currency)}</b> to buy new.
            </p>
          ) : null}
          <ul className="mt-3 divide-y divide-line text-sm">
            {trees.map((t) => {
              const e = estimateValue({ cultivar: t.cultivar, heightCm: t.heightCm, planting: t.planting });
              return (
                <li key={t.id} className="flex items-center justify-between gap-2 py-2">
                  <Link href={`/tree/?id=${t.id}`} className="hover:underline">&lsquo;{t.cultivar}&rsquo;{t.heightCm ? <span className="text-muted"> · {t.heightCm} cm</span> : null}</Link>
                  <span className={e ? "font-medium" : "text-xs text-muted"}>{e ? range(e.retail, currency) : "Add height"}</span>
                </li>
              );
            })}
          </ul>
          {missing.length > 0 && <p className="mt-2 text-xs text-muted">Tap a tree, then Edit details, to add its height.</p>}
        </Card>
      )}

      <Card className="bg-paper">
        <h2 className="font-serif text-lg">How we estimate</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>Starts from typical Irish and UK nursery prices for a healthy potted maple of that height.</li>
          <li>Dwarf, lace-leaf, full moon and hard-to-find cultivars cost more. Mass-produced ones like &lsquo;Bloodgood&rsquo; cost a little less.</li>
          <li>&ldquo;If you sold it&rdquo; is about half the new price, which is what second-hand plants usually fetch.</li>
          <li>Shape, trunk, pot size and where you sell all matter, so treat this as a ballpark, not a valuation.</li>
        </ul>
      </Card>
    </div>
  );
}
