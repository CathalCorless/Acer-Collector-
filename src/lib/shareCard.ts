// Draws shareable images (collection or single tree) on a canvas, in the
// app's colours, with the app's address so friends can find it.

export type Format = "square" | "story";

const C = {
  paper: "#f8f5ef",
  card: "#fffdf9",
  ink: "#2a2522",
  muted: "#7a6f66",
  line: "#e7dfd3",
  maple: "#b23a24",
  mapleDark: "#922d1b",
  moss: "#4f6b3a",
};

export interface CollectionCardData {
  title: string;
  count: number;
  cultivars: string[];
  photos: Blob[];
  site: string;
}

export interface TreeCardData {
  cultivar: string;
  species: string;
  nickname?: string;
  autumn?: string;
  photo?: Blob;
  site: string;
}

function fonts() {
  const css = getComputedStyle(document.documentElement);
  return {
    serif: `${css.getPropertyValue("--font-serif-display").trim() || ""}, Georgia, serif`.replace(/^, /, ""),
    sans: `${css.getPropertyValue("--font-geist-sans").trim() || ""}, system-ui, sans-serif`.replace(/^, /, ""),
  };
}

async function loadImage(src: Blob | string): Promise<CanvasImageSource & { width: number; height: number }> {
  if (src instanceof Blob) {
    try {
      return await createImageBitmap(src);
    } catch {
      /* fall through to <img> */
    }
  }
  const url = src instanceof Blob ? URL.createObjectURL(src) : src;
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    if (src instanceof Blob) URL.revokeObjectURL(url);
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCover(ctx: CanvasRenderingContext2D, img: { width: number; height: number } & CanvasImageSource, x: number, y: number, w: number, h: number, r: number) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  ctx.restore();
}

function placeholder(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, leaf: CanvasImageSource) {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#f1ddd6");
  g.addColorStop(1, "#dfe5d6");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const s = Math.min(w, h) * 0.45;
  roundRect(ctx, x + (w - s) / 2, y + (h - s) / 2, s, s, s * 0.22);
  ctx.clip();
  ctx.drawImage(leaf, x + (w - s) / 2, y + (h - s) / 2, s, s);
  ctx.restore();
}

/** Wraps text into at most maxLines lines; returns the lines. */
function wrap(ctx: CanvasRenderingContext2D, words: string[], sep: string, maxWidth: number, maxLines: number, more: (n: number) => string) {
  const lines: string[] = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const next = line ? line + sep + words[i] : words[i];
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    if (lines.length === maxLines - 1) {
      const rest = words.length - i;
      let last = `${line}${sep}${more(rest)}`;
      while (ctx.measureText(last).width > maxWidth && line.includes(sep)) {
        line = line.slice(0, line.lastIndexOf(sep));
        const hidden = words.length - line.split(sep).length;
        last = `${line}${sep}${more(hidden)}`;
      }
      lines.push(last);
      return lines;
    }
    if (line) lines.push(line);
    line = words[i];
  }
  if (line) lines.push(line);
  return lines;
}

function footer(ctx: CanvasRenderingContext2D, W: number, H: number, logo: CanvasImageSource, site: string, f: ReturnType<typeof fonts>) {
  const h = 140;
  ctx.fillStyle = C.maple;
  ctx.fillRect(0, H - h, W, h);
  const logoSize = 76;
  ctx.save();
  roundRect(ctx, 60, H - h + (h - logoSize) / 2, logoSize, logoSize, 18);
  ctx.clip();
  ctx.drawImage(logo, 60, H - h + (h - logoSize) / 2, logoSize, logoSize);
  ctx.restore();
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.font = `600 44px ${f.serif}`;
  ctx.fillText("Acer Collector", 160, H - h / 2 - 18);
  ctx.font = `400 28px ${f.sans}`;
  ctx.globalAlpha = 0.9;
  ctx.fillText(site.replace(/^https?:\/\//, "").replace(/\/$/, ""), 160, H - h / 2 + 26);
  ctx.globalAlpha = 1;
  ctx.textBaseline = "alphabetic";
}

function setup(format: Format) {
  const W = 1080;
  const H = format === "square" ? 1080 : 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  return { canvas, ctx, W, H };
}

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't create image"))), "image/png"));

export async function drawCollectionCard(d: CollectionCardData, format: Format): Promise<Blob> {
  await document.fonts.ready;
  const f = fonts();
  const { canvas, ctx, W, H } = setup(format);
  const logo = await loadImage("/icon-192.png");
  const imgs = await Promise.all(d.photos.slice(0, 4).map((p) => loadImage(p).catch(() => null)));
  const photos = imgs.filter((x): x is NonNullable<typeof x> => !!x);

  const pad = 60;
  const gap = 16;
  const r = 28;
  const gridH = format === "square" ? 560 : 1060;
  const gx = pad;
  const gy = format === "square" ? pad : 120;
  const gw = W - pad * 2;

  if (photos.length === 0) placeholder(ctx, gx, gy, gw, gridH, r, logo);
  else if (photos.length === 1) drawCover(ctx, photos[0], gx, gy, gw, gridH, r);
  else if (photos.length === 2) {
    const w = (gw - gap) / 2;
    drawCover(ctx, photos[0], gx, gy, w, gridH, r);
    drawCover(ctx, photos[1], gx + w + gap, gy, w, gridH, r);
  } else if (photos.length === 3) {
    const w = (gw - gap) * 0.6;
    const w2 = gw - gap - w;
    const h2 = (gridH - gap) / 2;
    drawCover(ctx, photos[0], gx, gy, w, gridH, r);
    drawCover(ctx, photos[1], gx + w + gap, gy, w2, h2, r);
    drawCover(ctx, photos[2], gx + w + gap, gy + h2 + gap, w2, h2, r);
  } else {
    const w = (gw - gap) / 2;
    const h = (gridH - gap) / 2;
    photos.slice(0, 4).forEach((p, i) => drawCover(ctx, p, gx + (i % 2) * (w + gap), gy + Math.floor(i / 2) * (h + gap), w, h, r));
  }

  let y = gy + gridH + (format === "square" ? 64 : 110);
  ctx.fillStyle = C.maple;
  ctx.font = `600 26px ${f.sans}`;
  ctx.fillText(d.title.toUpperCase(), pad, y);

  y += format === "square" ? 82 : 120;
  ctx.fillStyle = C.ink;
  ctx.font = `600 ${format === "square" ? 84 : 120}px ${f.serif}`;
  ctx.fillText(`${d.count} ${d.count === 1 ? "maple" : "maples"}`, pad, y);

  const listSize = format === "square" ? 34 : 44;
  ctx.font = `400 ${listSize}px ${f.serif}`;
  ctx.fillStyle = C.muted;
  const names = d.cultivars.map((n) => `‘${n}’`);
  const lines = wrap(ctx, names, "  ·  ", W - pad * 2, format === "square" ? 2 : 5, (n) => `+${n} more`);
  y += format === "square" ? 62 : 90;
  for (const line of lines) {
    ctx.fillText(line, pad, y);
    y += listSize * 1.4;
  }

  footer(ctx, W, H, logo, d.site, f);
  return toBlob(canvas);
}

export async function drawTreeCard(d: TreeCardData, format: Format): Promise<Blob> {
  await document.fonts.ready;
  const f = fonts();
  const { canvas, ctx, W, H } = setup(format);
  const logo = await loadImage("/icon-192.png");
  const photo = d.photo ? await loadImage(d.photo).catch(() => null) : null;

  const pad = 60;
  const r = 28;
  const ph = format === "square" ? 560 : 1150;
  const py = format === "square" ? pad : 120;
  if (photo) drawCover(ctx, photo, pad, py, W - pad * 2, ph, r);
  else placeholder(ctx, pad, py, W - pad * 2, ph, r, logo);

  let y = py + ph + (format === "square" ? 64 : 110);
  ctx.fillStyle = C.maple;
  ctx.font = `600 26px ${f.sans}`;
  ctx.fillText("FROM MY JAPANESE MAPLE COLLECTION", pad, y);

  y += format === "square" ? 86 : 130;
  ctx.fillStyle = C.ink;
  let size = format === "square" ? 80 : 110;
  ctx.font = `600 ${size}px ${f.serif}`;
  const name = `‘${d.cultivar}’`;
  while (ctx.measureText(name).width > W - pad * 2 && size > 40) {
    size -= 4;
    ctx.font = `600 ${size}px ${f.serif}`;
  }
  ctx.fillText(name, pad, y);

  y += format === "square" ? 56 : 80;
  ctx.fillStyle = C.muted;
  ctx.font = `italic 400 ${format === "square" ? 34 : 44}px ${f.serif}`;
  ctx.fillText(`${d.species}${d.nickname ? ` · ${d.nickname}` : ""}`, pad, y);

  if (d.autumn) {
    y += format === "square" ? 54 : 80;
    ctx.fillStyle = C.moss;
    ctx.font = `400 ${format === "square" ? 30 : 40}px ${f.sans}`;
    ctx.fillText(`🍁 Autumn colour: ${d.autumn.toLowerCase()}`, pad, y);
  }

  footer(ctx, W, H, logo, d.site, f);
  return toBlob(canvas);
}
