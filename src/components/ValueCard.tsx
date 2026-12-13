"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import type { Tree } from "@/lib/types";
import {
  CONDITIONS,
  CURRENCIES,
  estimateValue,
  money,
  range,
  setCurrency,
  useCurrency,
  type Condition,
  type Currency,
  type Estimate,
} from "@/lib/value";

const select = "rounded-md border border-line bg-white px-2 py-1 text-sm";

export function CurrencySelect() {
  const currency = useCurrency();
  return (
    <select aria-label="Currency" className={select} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
    </select>
  );
}

export function EstimateResult({ estimate, paid }: { estimate: Estimate; paid?: number }) {
  const currency = useCurrency();
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-maple/5 p-3">
          <p className="text-xs uppercase tracking-wide text-muted">To buy new</p>
          <p className="font-serif text-2xl text-maple">{range(estimate.retail, currency)}</p>
        </div>
        <div className="rounded-lg bg-paper p-3">
          <p className="text-xs uppercase tracking-wide text-muted">If you sold it</p>
          <p className="font-serif text-2xl">{range(estimate.resale, currency)}</p>
        </div>
      </div>
      {paid != null && paid > 0 && (
        <p className="mt-2 text-sm text-muted">
          You paid {new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(paid)}.
        </p>
      )}
      {estimate.notes.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-muted">
          {estimate.notes.map((n) => <li key={n}>{n}</li>)}
        </ul>
      )}
    </div>
  );
}

export function ValueCard({ tree, onEdit }: { tree: Tree; onEdit: () => void }) {
  const [condition, setCondition] = useState<Condition>("Good");
  const estimate = estimateValue({ cultivar: tree.cultivar, heightCm: tree.heightCm, planting: tree.planting, condition });

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl">💶 What&rsquo;s it worth?</h2>
        <span className="flex gap-2">
          {estimate && (
            <select aria-label="Condition" className={select} value={condition} onChange={(e) => setCondition(e.target.value as Condition)}>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c} condition</option>)}
            </select>
          )}
          <CurrencySelect />
        </span>
      </div>
      {estimate ? (
        <>
          <EstimateResult estimate={estimate} paid={tree.price} />
          <p className="mt-3 text-xs text-muted">
            A rough guide from typical nursery prices for a {tree.heightCm} cm tree, not a valuation. Update the height as it grows.
          </p>
        </>
      ) : (
        <p className="text-sm">
          Add this tree&rsquo;s <b>height</b> to see an estimate.{" "}
          <button className="text-maple hover:underline" onClick={onEdit}>Edit details</button>
        </p>
      )}
    </Card>
  );
}

/** Sum of estimates across trees that have a height. */
export function collectionValue(trees: Tree[]) {
  let lo = 0, hi = 0, counted = 0;
  for (const t of trees) {
    const e = estimateValue({ cultivar: t.cultivar, heightCm: t.heightCm, planting: t.planting });
    if (!e) continue;
    lo += e.retail[0];
    hi += e.retail[1];
    counted++;
  }
  return { retail: [lo, hi] as [number, number], counted };
}

export { money };
