// Makes the site's web photos from full-size exports (tools/raw_previews.py export).
//
//   node tools/build_photos.mjs <folder of exports>     (photo-exports, made by tools/app-demo/from_catalog.py)
//
// sharp writes no metadata unless asked, so nothing about place, camera or time reaches public/.
// Photos are never cropped.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// The demo's photos (tools/app-demo/shots.json), each at two widths; the ones the page itself shows get more.
const PAGE = {
  "kingfisher-6": [640, 960, 1600, 2400, 6192], // the lens shows it at full size
  // The species wall: up to 1,200 px wide each (site.css), so 2400 for a 2x screen.
  ...Object.fromEntries(["roller-8", "plains-1", "leopard-3", "flamingos-6"].map((n) => [n, [640, 960, 1600, 2400]])),
  // The eight of the phone's quiz (components/Trial.tsx).
  ...Object.fromEntries(["owl-2", "cranes-1", "robin-3", "elephants-1", "waders-4", "weavers-1", "coots-2", "lions-3"].map((n) => [n, [320, 640, 1280, 1600]])),
};
const { shots } = JSON.parse(await readFile(path.join(import.meta.dirname, "app-demo", "shots.json"), "utf8"));
// An event's cover (its id is the event's) is the photo the demo opens on: one size larger.
const PHOTOS = shots.map((s) => ({ from: s.name, to: s.name, widths: PAGE[s.name] ?? (s.id === s.event ? [640, 1280, 2000] : [640, 1280]) }));
for (const name of Object.keys(PAGE)) if (!shots.some((s) => s.name === name)) throw new Error(`${name} is not one of the demo's photos`);

const source = process.argv[2];
const out = path.join(import.meta.dirname, "..", "public", "photos");
await mkdir(out, { recursive: true });
const files = await readdir(source);

const sizes = {};
await Promise.all(
  PHOTOS.map(async ({ from, to, widths }) => {
    const file = files.find((f) => path.parse(f).name === from);
    if (!file) throw new Error(`${from} is not in ${source}`);
    const image = sharp(path.join(source, file));
    const { width, height } = await image.metadata();
    for (const w of widths) {
      await image.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: w > 5000 ? 72 : 78 }).toFile(path.join(out, `${to}-${w}.webp`));
    }
    // A new rendering gets a new address, so browsers never show a cached older one.
    const v = createHash("sha256").update(await readFile(path.join(out, `${to}-${widths[0]}.webp`))).digest("hex").slice(0, 8);
    sizes[to] = { width, height, widths, v };
  }),
);

// A photo no longer in the list leaves the folder, so nothing unlisted is ever published.
const made = new Set(PHOTOS.flatMap(({ to, widths }) => widths.map((w) => `${to}-${w}.webp`)));
for (const f of await readdir(out)) if (!made.has(f)) await rm(path.join(out, f));

const sorted = Object.fromEntries(Object.entries(sizes).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(path.join(import.meta.dirname, "..", "lib", "photo-sizes.json"), JSON.stringify(sorted, null, 2) + "\n");

// Every photo on the page, on one sheet, to say yes or no to before the site goes online.
const [w, h, cols] = [480, 370, 4];
const tiles = await Promise.all(
  PHOTOS.map(async ({ from, to, widths }, i) => {
    const photo = await sharp(path.join(out, `${to}-${widths.find((n) => n >= 640)}.webp`)).resize(w - 12, 312, { fit: "contain", background: "#171412" }).png().toBuffer();
    const label = Buffer.from(`<svg width="${w}" height="40"><text x="8" y="26" font-family="Segoe UI, sans-serif" font-size="19" fill="#f3eee6">${i + 1}. ${to} (${from})</text></svg>`);
    const [left, top] = [(i % cols) * w, Math.floor(i / cols) * h];
    return [{ input: photo, left: left + 6, top: top + 6 }, { input: label, left, top: top + 320 }];
  }),
);
await sharp({ create: { width: cols * w, height: Math.ceil(PHOTOS.length / cols) * h, channels: 3, background: "#0e0c0b" } })
  .composite(tiles.flat())
  .jpeg({ quality: 86 })
  .toFile(path.join(import.meta.dirname, "..", "photos-to-approve.jpg"));
console.log(`${PHOTOS.length} photos written to public/photos, and to photos-to-approve.jpg`);
