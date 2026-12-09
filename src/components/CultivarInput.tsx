"use client";

import { CULTIVARS, findCultivar, SPECIES_OPTIONS } from "@/lib/cultivars";
import { Field, inputClass } from "./ui";

/** Cultivar name with library suggestions; picking a known cultivar fills in the species. */
export function CultivarFields({
  cultivar,
  species,
  onChange,
}: {
  cultivar: string;
  species: string;
  onChange: (v: { cultivar: string; species: string }) => void;
}) {
  return (
    <>
      <Field label="Cultivar" hint="Pick from the library or type any name">
        <input
          className={inputClass}
          list="cultivar-options"
          value={cultivar}
          required
          placeholder="e.g. Sango-kaku"
          onChange={(e) => {
            const match = findCultivar(e.target.value);
            onChange({ cultivar: e.target.value, species: match ? match.species : species });
          }}
        />
        <datalist id="cultivar-options">
          {CULTIVARS.map((c) => (
            <option key={c.name} value={c.name}>
              {c.species}
            </option>
          ))}
        </datalist>
      </Field>
      <Field label="Species">
        <input
          className={inputClass}
          list="species-options"
          value={species}
          placeholder="Acer palmatum"
          onChange={(e) => onChange({ cultivar, species: e.target.value })}
        />
        <datalist id="species-options">
          {SPECIES_OPTIONS.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </Field>
    </>
  );
}
