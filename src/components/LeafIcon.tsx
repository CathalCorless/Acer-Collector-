import type { LeafShape } from "@/lib/identify";

// Draws a stylised maple leaf as an SVG path from a few shape parameters.
const SHAPES: Record<LeafShape, { lobes: number; spread: number; inner: number; width: number; sharp: number; teeth: number; toothDepth: number }> = {
  palmate: { lobes: 7, spread: 250, inner: 0.28, width: 0.72, sharp: 2.4, teeth: 60, toothDepth: 0.05 },
  lace: { lobes: 7, spread: 270, inner: 0.07, width: 0.42, sharp: 1, teeth: 150, toothDepth: 0.38 },
  strap: { lobes: 7, spread: 250, inner: 0.1, width: 0.32, sharp: 0.7, teeth: 0, toothDepth: 0 },
  fullmoon: { lobes: 11, spread: 320, inner: 0.58, width: 1, sharp: 2.6, teeth: 70, toothDepth: 0.04 },
};

function leafPath(shape: LeafShape): string {
  const s = SHAPES[shape];
  const step = (s.spread / (s.lobes - 1)) * (Math.PI / 180);
  const start = -(s.spread / 2) * (Math.PI / 180);
  const centres = Array.from({ length: s.lobes }, (_, i) => start + i * step);
  const halfWidth = (step / 2) * s.width * 2;
  const pts: string[] = [];
  const N = 720;
  for (let k = 0; k <= N; k++) {
    const th = -Math.PI + (2 * Math.PI * k) / N; // 0 = straight up
    let lobe = 0;
    centres.forEach((c, i) => {
      const len = 1 - Math.abs(i - (s.lobes - 1) / 2) / (s.lobes * 0.9); // side lobes shorter
      const d = Math.abs(th - c) / halfWidth;
      if (d < 1) lobe = Math.max(lobe, len * Math.pow(1 - d, s.sharp) ** 0.5);
    });
    let r = s.inner + (1 - s.inner) * lobe;
    if (Math.abs(th) > (s.spread / 2 + 20) * (Math.PI / 180)) r = Math.min(r, s.inner * 0.6 + 0.05); // notch at stem
    if (s.teeth) r *= 1 - s.toothDepth * Math.abs(Math.sin(s.teeth * th)) * lobe;
    const x = 50 + 44 * r * Math.sin(th);
    const y = 54 - 44 * r * Math.cos(th);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const PATHS = Object.fromEntries(
  (Object.keys(SHAPES) as LeafShape[]).map((k) => [k, leafPath(k)]),
) as Record<LeafShape, string>;

export function LeafIcon({ shape, className = "h-16 w-16" }: { shape: LeafShape; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path d="M50 58 L50 96" stroke="#8f2a1a" strokeWidth="2.2" strokeLinecap="round" />
      <path d={PATHS[shape]} fill="#c2412d" stroke="#8f2a1a" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}
