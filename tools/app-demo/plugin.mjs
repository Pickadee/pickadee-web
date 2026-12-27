// Turns the app's mock backend into the website's demo as its modules load, so nothing in
// pickadee-desktop changes: demo photos and events in place of the drawn egrets, and no string that
// looks like someone's computer or home. Each edit replaces text that must still be there: when the app
// moves on and a pattern is gone, the build stops and names it.
import { createReadStream, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { edits as privateEdits } from "./private.mjs"; // git-ignored: see README.md

const FIRST_EVENT = JSON.parse(readFileSync(path.join(import.meta.dirname, "shots.json"), "utf8")).events[0].name;

const ALL = true;

/** @param {string} demo the address `demo.ts` is imported by */
const edits = (demo) => ({
  "ui/src/lib/mock.ts": [
    ['import * as dex from "./mockdex";', `import * as dex from "./mockdex";\nimport * as demo from ${JSON.stringify(demo)};`],

    // The demo starts with a new install's Keep cut-off: Settings shows it and a visitor can change it.
    ["  suggest: { keep_from: fresh ? 60 : 0, stars_from: null },", "  suggest: { keep_from: demo.KEEP_FROM, stars_from: null },"],
    // The app applies that cut-off when a suggestion or a burst is accepted. The mock compared with the
    // suggestions from before it, so Enter refused every burst with a frame under the cut-off ("This
    // burst changed") and Space kept such a frame.
    ["const pile = assessmentList.find((a) => a.photo === id)?.assessment?.pile;", "const pile = assessmentList.filter((a) => a.photo === id).map(withLines)[0]?.assessment?.pile;"],
    ["const s = assessmentList.find((a) => a.photo === id)?.assessment?.suggestion;", "const s = assessmentList.filter((a) => a.photo === id).map(withLines)[0]?.assessment?.suggestion;"],
    ["const s = assessmentList.find((a) => a.photo === before.id)?.assessment?.suggestion;", "const s = assessmentList.filter((a) => a.photo === before.id).map(withLines)[0]?.assessment?.suggestion;"],
    ["const pile = assessmentList.find((a) => a.photo === before.id)?.assessment?.pile;", "const pile = assessmentList.filter((a) => a.photo === before.id).map(withLines)[0]?.assessment?.pile;"],
    // A suggestion has no stars (demo.ts): accepting it keeps the photo and gives it none.
    ["{ kind: \"stars\", stars: Math.max(s.stars, 1) }", "(s.stars ? { kind: \"stars\", stars: s.stars } : { kind: \"verdict\", verdict: \"keep\" })", ALL],
    // The import's analysis keeps the measured pace of about 100 photos a minute (the fast card
    // scenario of the site's screenshot has run 2.4 minutes).
    ['scenario === "cards-fresh" ? [412, 1184] : [0, 0];', 'scenario === "cards-fresh" ? [240, 1184] : [0, 0];'],

    // ---- Nothing personal-looking (the computer, cameras and places are in private.mjs) ----
    ['{ name: "events", path: LIBRARY }', '{ name: "Photos", path: LIBRARY }', ALL],
    ['name: "Mangrove egrets",', "name: demo.EVENTS[0][0],"],
    ["2026-05-23_Mangrove egrets`", "${demo.EVENTS[0][1]}_${demo.EVENTS[0][0]}`"],
    ['  firstDay: "2026-05-23",\n  lastDay: "2026-05-23",', "  firstDay: demo.EVENTS[0][1],\n  lastDay: demo.EVENTS[0][2],"],

    // ---- The demo's events and their photos; no NAS folders; the demo's own clips ----
    [
      [
        '    ["Kingfisher", "2026-09-25", "2026-09-25", 214, 31],',
        '    ["Dragonflies and egrets", "2026-08-15", "2026-08-17", 642, 58],',
        '    ["Safari", "2026-02-19", "2026-02-24", 3412, 270],',
        '    ["Little grebe", "2026-02-14", "2026-02-14", 176, 12],',
        '    ["Black swans", "2026-01-11", "2026-01-11", 305, 22],',
      ].join("\n"),
      "    ...demo.OTHER_EVENTS,",
    ],
    ["videos: i === 0 ? 9 : 0,", "videos: 0,"],
    ["  keepers: 30,\n  videos: 4,", "  keepers: 30,\n  videos: 1,"],
    ['name === "Safari" ? ({ codes: ["TZ"],', "demo.country(i + 2) ? ({ codes: [demo.country(i + 2)],"],
    // The library's folders are the three events (Getting started: the library is chosen).
    [
      ": { reading: null, eventsLeft: 0, eventsTotal: found.length, offline: false, looking: false, found: found.length };",
      ": { reading: null, eventsLeft: 0, eventsTotal: 1 + others.length, offline: false, looking: false, found: 1 + others.length };",
    ],
    [
      "const FOUND: [folder: string, first: string, last: string, photos: number, keepers: number, country: string][] = [",
      "const FOUND: [folder: string, first: string, last: string, photos: number, keepers: number, country: string][] = [];\nconst FOUND_APP: unknown[] = [",
    ],
    ['const nasReading = scenario === "nas-reading" || params.has("firstrun");', "const nasReading = false;"],
    ["const mockClips: VideoSummary[] = [", "const mockClips: VideoSummary[] = demo.clips(clipOf);\nconst mockClipsApp: VideoSummary[] = ["],
    ["    videos: mockClips.length,", "    videos: mockClips.filter((c) => demo.clipEvent(c.id) === e.id).length,"],
    ["event_videos: () => mockClips.map(", "event_videos: () => mockClips.filter((c) => demo.clipEvent(c.id) === args?.event).map("],
    ["export function videoUrl(id: number, proxy: boolean): string {", "export function videoUrl(id: number, proxy: boolean): string {\n  if (id > 0) return demo.videoUrl(id);"],
    ["const WITH_EGRETS = [108, 113];", "const WITH_EGRETS = demo.OTHER_EVENTS.map((_, i) => i + 2);"],
    // Every event is open in the left rail, as in a library in use; none is on screen until asked for.
    [": { events: [], active: null };", ": { events: demo.EVENTS.map((_, i) => i + 1), active: null };"],

    // ---- The photos and what the engine says of them ----
    ["const egretList = egretPhotos();", "const egretList = demo.photos();\nconst everyPhoto = () => egretList;"],
    ["function egretAssessments(): PhotoAssessment[] {", "function egretAssessments(): PhotoAssessment[] {\n  return demo.assessments(egretList, remeasuring);"],
    // Every event's card is counted from its own photos, as the egrets' was.
    [
      "function egretCard(): EventCard {",
      "function egretCard(e: EventCard = egrets): EventCard {\n  const egretList = everyPhoto().filter((p) => demo.eventOf(p.id) === e.id);",
    ],
    ["    ...egrets,\n    photos: n,", "    ...e,\n    photos: n,"],
    ["card: target.id === 1 ? egretCard() : target", "card: cardOf(target.id)!"],
    [
      "photos: () => (egretsOf(args?.event) ? egretList.map((p) => ({ ...p })) : []),",
      "photos: () => egretList.filter((p) => demo.eventOf(p.id) === args?.event).map((p) => ({ ...p })),",
    ],
    [
      "bursts: () => (egretsOf(args?.event) ? egretBursts() : []),",
      "bursts: () => egretBursts().filter((b) => demo.eventOf(b.photos[0]) === args?.event).map((b, position) => ({ ...b, position })),",
    ],
    [
      "assessments: () => (egretsOf(args?.event) ? assessmentList.map(withLines) : []),",
      "assessments: () => assessmentList.filter((a) => demo.eventOf(a.photo) === args?.event).map(withLines),",
    ],
    // Scenes: one per animal, of the event being looked at.
    [
      'const SCENE_NAME: Record<string, string> = { a: "Little egret", b: "Grey heron", c: "Little egret", d: "No animal · 10:01" };',
      "const SCENE_NAME: Record<string, string> = demo.SCENE_NAME;\nlet sceneEvent: unknown = 1;",
    ],
    ["function mockScenes(): Scene[] {", "function mockScenes(event: unknown = sceneEvent): Scene[] {\n  sceneEvent = event;"],
    ["const base = new Map(bursts.map((b, i) => [b.id, SCENE_OF[i % SCENE_OF.length]]));", "const base = new Map(bursts.map((b) => [b.id, demo.sceneKey(b.id)]));"],
    ["  return [...out.values()];\n}", "  return [...out.values()].filter((s) => demo.eventOf(s.anchor) === event);\n}"],
    ["event_scenes: () => (egretsOf(args?.event) ? mockScenes() : []),", "event_scenes: () => mockScenes(args?.event),"],
    // Sizes, hand-off lists and searches name each photo's own event.
    ["(e.id === 1 ? sum(egretList) : e.photos * 38e6)", "sum(egretList.filter((p) => demo.eventOf(p.id) === e.id))"],
    ["e.id === 1 ? sum(rejected) : (REJECTS_GB[e.id] ?? 0) * 1e9", "sum(rejected.filter((p) => demo.eventOf(p.id) === e.id))"],
    [
      'photos.length ? [{ event: 1, title: "Mangrove egrets", day: "2026-05-23", photos }] : [];',
      "[egrets, ...others].map((e) => ({ event: e.id, title: e.name, day: e.firstDay, photos: photos.filter((t) => demo.eventOf(t.id) === e.id) })).filter((g) => g.photos.length > 0);",
    ],
    // No keeper has been to DxO or Lightroom before the visitor sends it there.
    ["const inLr = kept.filter((p) => p.id === 1).map((p) => p.id);", "const inLr: number[] = [];"],
    ["inLightroom: 230 }", "inLightroom: inLr.length }"],
    ["const hot = keep.filter((p, i) => (p.iso ?? 0) >= 1600 && i % 3 !== 0);", "const hot: typeof keep = [];"],
    ["const back = keep.filter((p, i) => (p.iso ?? 0) >= 1600 && i % 3 === 0);", "const back: typeof keep = [];"],
    ["...straight.slice(0, 3).map((p) => p.id), ", ""],
    ["![null, 1].includes(args?.event as number | null)) return [];", "false) return [];"],
    [
      ".filter((p) => words.every((w) => [p.original, p.camera, p.lens]",
      ".filter((p) => (args?.event == null || demo.eventOf(p.id) === args.event) && words.every((w) => [p.original, p.camera, p.lens]",
    ],
    [
      ".map((p) => ({ event: 1, eventName: egrets.name, photo: p.id,",
      ".map((p) => ({ event: demo.eventOf(p.id)!, eventName: cardOf(demo.eventOf(p.id)!)!.name, photo: p.id,",
    ],
    [
      "scene_search: () => {",
      'scene_search: () => {\n      if (!params.has("scene")) return demo.sceneSearch(String(args?.query ?? ""), (args?.event as number | null) ?? null, egretBursts(), (id: number) => cardOf(id)!.name);',
    ],

    // ---- How it opens: on the photo, whole, every photo in reach; a library with room ----
    ['  filter: "undecided",\n  zoom: "eye" as const,', '  filter: "all",\n  zoom: "fit" as const,'],
    ["take_open_photo: () => null,", "take_open_photo: () => demo.openPhoto(params),"],
    ['(params.get("disk") ?? "low")', '(params.get("disk") ?? "ok")'],

    // ---- Pictures ----
    ["export function imageUrl(id: number): string {", "export const thumbUrl = (id: number) => demo.thumbUrl(id);\nexport const cardThumbUrl = (index: number) => demo.cardThumbUrl(index);\nexport function imageUrl(id: number): string {\n  if (!unreadable(id)) return demo.imageUrl(id);"],
    ["export function eyeUrl(id: number, at: [number, number] | null): string {", "export function eyeUrl(id: number, at: [number, number] | null): string {\n  return demo.eyeUrl(id, at);"],
    ["export function portraitUrl(id: number): string {", "export function portraitUrl(id: number): string {\n  return demo.portraitUrl(id);"],
  ],

  // Thumbnails are the photos' small files; the viewer keeps the large ones (`imageUrl`).
  "ui/src/lib/api.ts": [
    ["`http://pickadee.localhost/thumb/${id}?${CACHED}` : mock.imageUrl(id));", "`http://pickadee.localhost/thumb/${id}?${CACHED}` : mock.thumbUrl(id));"],
    ["`http://pickadee.localhost/card/${scan}/${index}` : mock.imageUrl(index));", "`http://pickadee.localhost/card/${scan}/${index}` : mock.cardThumbUrl(index));"],
  ],

  // The eye crop is cut from the photo by CSS (demo.ts's `eyeStyle`).
  "ui/src/lib/inset.ts": [
    [
      "export function oneToOne(url: string, side: number, dpr: number): string {",
      `import { eyeStyle } from ${JSON.stringify(demo)};\nexport function oneToOne(url: string, side: number, dpr: number): string {\n  const demoStyle = eyeStyle(url, side, dpr);\n  if (demoStyle) return demoStyle;`,
    ],
  ],

  // The life list: the demo's species are the ones seen, with their photos.
  "ui/src/lib/mockdex.ts": [
    ['import type {\n  About,', `import * as demo from ${JSON.stringify(demo)};\nimport type {\n  About,`],
    [
      [
        '  { id: 1, name: "Mangrove egrets", day: "2026-05-23", code: "CN" },',
        '  { id: 2, name: "Kingfisher", day: "2026-09-25", code: "FR" },',
        '  { id: 3, name: "Dragonflies and egrets", day: "2026-08-15", code: "ID" },',
        '  { id: 4, name: "Safari", day: "2026-02-19", code: "TZ" },',
        '  { id: 5, name: "Little grebe", day: "2026-02-14", code: "CN" },',
        '  { id: 6, name: "Black swans", day: "2026-01-11", code: "" },',
        '  { id: 7, name: "Winter in Japan", day: "2026-01-04", code: "JP" },',
      ].join("\n"),
      "  ...demo.DEX_EVENTS,",
    ],
    // The foxes' pack, by its title in the app (crates/pickadee-engine/species_packs.json): the mock has no dogs.
    ['  ["Wild cats", "mammals", ["Felidae"]],', '  ["Wild cats", "mammals", ["Felidae"]],\n  ["Wolves, foxes and wild dogs", "mammals", ["Canidae"]],'],
    // The demo's species the mock has none of join its list.
    ["const CURATED: Curated[] = [", "const CURATED_APP: Curated[] = ["],
    [
      "function world() {\n  if (built) return built;",
      "function world() {\n  if (built) return built;\n  const CURATED = [...(demo.dexSpecies(CURATED_APP.map((c) => c[0].toLowerCase()), n) as unknown as Curated[]), ...CURATED_APP];",
    ],
    ["for (const [event, count, keepers, stars, engine] of sightings) {", "for (const [event, count, keepers, stars, engine] of sightings.slice(0, 0)) {"],
    [
      "    return sp;\n  }",
      "    for (const s of demo.sightings(sp.key)) {\n      const e = eventOf(s.event);\n      sp.sightings.push({ ...s, eventName: e.name, day: e.day, code: e.code });\n    }\n    return sp;\n  }",
    ],
  ],
  // The event name the import suggests is the demo's own.
  "ui/src/components/ImportPanel.svelte": [['"e.g. Mangrove egrets"', JSON.stringify(`e.g. ${FIRST_EVENT}`)]],
  // Every visit starts the same, with the photo's details open: a saved layout is not read, so Start again
  // starts over. `&bursts` in the address opens the list of bursts too (the visitor's demo and its still
  // picture); the other screenshots keep the app's own start, with that list folded.
  "ui/src/lib/layout.svelte.ts": [['localStorage.getItem(KEY) ?? "null"', 'JSON.stringify({ v: LAYOUT_VERSION, inspHidden: false, railHidden: !new URLSearchParams(location.search).has("bursts") })']],
  "ui/src/views/Settings.svelte": [['" · developer server, mock data"', '" · web demo"']],
});

/**
 * @param {{ app: string, web: string }} folders pickadee-desktop and pickadee-web
 * @returns {import("vite").Plugin}
 */
export default function pickadeeDemo({ app, web }) {
  const posix = (p) => p.replace(/\\/g, "/");
  const list = edits(posix(path.join(import.meta.dirname, "demo.ts")));
  for (const [file, todo] of Object.entries(privateEdits)) list[file] = [...todo, ...(list[file] ?? [])];
  const seen = new Set();
  return {
    name: "pickadee-demo",
    enforce: "pre",
    transform(code, id) {
      if (id.includes("?")) return null;
      const file = posix(path.relative(app, id));
      const todo = list[file];
      if (!todo) return null;
      seen.add(file);
      let out = code.replace(/\r\n/g, "\n");
      for (const [from, to, all] of todo) {
        if (!out.includes(from)) this.error(`app-demo: ${file} no longer has\n  ${from}\nUpdate tools/app-demo/plugin.mjs to the app's new code.`);
        out = all ? out.replaceAll(from, to) : out.replace(from, () => to);
      }
      return { code: out, map: null };
    },
    buildEnd() {
      const missed = Object.keys(list).filter((f) => !seen.has(f));
      if (missed.length) this.error(`app-demo: the build never loaded ${missed.join(", ")}: has the app moved them?`);
    },
    // The dev server gives the site's photos at /photos and its clip at /clips, as the site itself does beside /app.
    configureServer(server) {
      for (const folder of ["photos", "clips"])
        server.middlewares.use(`/${folder}`, (req, res, next) => {
          const file = path.join(web, "public", folder, path.basename(decodeURIComponent((req.url ?? "").split("?")[0])));
          if (!existsSync(file)) return next();
          res.setHeader("Content-Type", { ".webp": "image/webp", ".mp4": "video/mp4", ".jpg": "image/jpeg" }[path.extname(file)] ?? "application/octet-stream");
          createReadStream(file).pipe(res);
        });
    },
  };
}
