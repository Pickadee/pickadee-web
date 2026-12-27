// The demo's data: the maker's own photos as a few outings, with what Pickadee's engine found in each
// (shots.json, made from the catalog by from_catalog.py). plugin.mjs puts it in place of the app
// mock's drawn egrets (mock.ts, mockdex.ts). The eye, the box, the frame edges, the animal's name, the
// sharpness figures and the suggestion with its place in the burst are all the app's own.
import sizes from "../../lib/photo-sizes.json";
import data from "./shots.json";
import type { BurstSummary, FactsView, Guess, PhotoAssessment, PhotoSummary, SceneResults, VideoSummary } from "../../../pickadee-desktop/ui/src/lib/api";

type Name = keyof typeof sizes;
type Box = [number, number, number, number];
type Eye = [number, number];

/** By the name in lower case: name, scientific, family, order, class, French, Chinese, pinyin (the app shows the three languages). */
const SPECIES = data.species as unknown as Record<string, [string, string, string, string, string, string, string, string]>;

interface Shot {
  id: number;
  name: Name;
  event: number;
  burst: number;
  /** The camera's local time. */
  at: string;
  ms: number;
  /** The camera's file name. */
  file: string;
  species: string | null;
  /** What the photo shows, for the search: its scene's photos are numbered best first. */
  words?: string;
  /** How sure the engine was of that name, 0 to 1; null when the name is the maker's own correction. */
  p: number | null;
  /** The animal's eye and box, as fractions of the photo; null when there is none. */
  eye: Eye | null;
  box: Box | null;
  /** Pickadee's own suggestion, as the app gave it to from_catalog.py with no Keep cut-off set. */
  verdict: "keep" | "reject" | "unsure";
  stars: number;
  /** Reject: the reasons. Unsure: the ones it came close to. Keep: none. */
  reasons: string[];
  why: string[];
  /** Its place in its burst's order, from 1; absent for a single. */
  rank?: number;
  pick: boolean;
  /** The numbers of Cull's facts pane; null where the app has none (a single, no eye). */
  eyeVsBest: number | null;
  subjectVsBest: number | null;
  eyeVsSubject: number | null;
  subjectVsBackground: number | null;
  clipped: number | null;
  edges: string[];
  iso: number;
  exposure: string;
  fNumber: number;
  focal: number;
}

/** An event's cover, and where Cull opens, is the photo with the event's id. */
const SHOTS = data.shots as unknown as Shot[];
/** The Keep cut-off the demo starts with, in percent (plugin.mjs puts it in the mock's settings). */
export const KEEP_FROM: number = data.keepFrom;
const byId = new Map(SHOTS.map((s) => [s.id, s]));

/** The events, by id: name, first day, last day, country (set by hand, as on a trip abroad). An event
 * is one outing with a made-up name that says no real place; its animals are its scenes (`sceneOf`).
 * The first takes the place of the mock's own egrets event. */
export const EVENTS: [name: string, first: string, last: string, country: string][] = data.events.map((e) => [e.name, e.first, e.last, e.country]);
/** The events after the first (mock.ts's `others`): name, first day, last day, photos, keepers. */
export const OTHER_EVENTS = EVENTS.slice(1).map(([name, first, last]): [string, string, string, number, number] => [name, first, last, 0, 0]);
/** The life list's events (mockdex.ts). */
export const DEX_EVENTS = EVENTS.map(([name, day, , code], i) => ({ id: i + 1, name, day, code }));
export const country = (event: number): string => EVENTS[event - 1]?.[3] ?? "";

export const eventOf = (photo: number): number | null => byId.get(photo)?.event ?? null;

/** `?screen=cull&event=2` opens on the event's first photo to look at (its cover, whose id is the
 * event's); with `&grid`, on its grid as the app does. */
export function openPhoto(params: URLSearchParams): { event: number; photo: number } | null {
  const event = Number(params.get("event"));
  return params.get("screen") === "cull" && !params.has("grid") && eventOf(event) === event ? { event, photo: event } : null;
}

// No camera or lens: the site shows nothing of the maker's own equipment. The app leaves an empty one out.
const CAMERA = { camera: "", lens: "" };

export function photos(): PhotoSummary[] {
  return SHOTS.map((s) => ({
    id: s.id,
    name: s.file,
    original: s.file,
    captured: s.at,
    capturedMs: Date.parse(s.at) + s.ms,
    ...CAMERA,
    iso: s.iso,
    exposure: s.exposure,
    fNumber: s.fNumber,
    focalMm: s.focal,
    orientation: 1,
    af: s.eye ?? (s.box ? [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2] : [0.5, 0.5]),
    burst: s.burst,
    size: 34_000_000 + ((s.id * 7919) % 9) * 1_000_000,
    location: "event",
    verdict: "undecided",
    stars: 0,
    reasons: [],
    dxo: "auto",
    eye: null,
    species: s.species ? SPECIES[s.species][0] : null,
  }));
}

const guess = (key: string, p: number): Guess => {
  const [name, scientific, family, order, cls, fr, zh, pinyin] = SPECIES[key];
  return { name, scientific, family, order, class: cls, p, names: { fr: fr || null, zh: zh || null, pinyin: pinyin || null } };
};

/** The engine's view of every photo, as mock.ts's `egretAssessments` gives it. */
export function assessments(list: PhotoSummary[], remeasuring: Set<number>): PhotoAssessment[] {
  return SHOTS.map((s): PhotoAssessment => {
    if (remeasuring.has(s.id)) return { photo: s.id, status: "waiting", assessment: null, facts: null };
    // The user's eye mark is measured in place of the engine's own.
    const eye = list.find((p) => p.id === s.id)?.eye ?? s.eye;
    const facts: FactsView = {
      detector: "yolo11s-640",
      subject: s.box ? (s.species && SPECIES[s.species][4] === "Mammalia" ? "animal" : "bird") : null,
      rule: s.box ? "af" : null,
      subjectArea: s.box ? (s.box[2] - s.box[0]) * (s.box[3] - s.box[1]) : null,
      subjectBox: s.box,
      edges: s.edges,
      eyeModel: "eye-pose-v0-640",
      eyesSeen: s.eye ? 1 : 0,
      eye,
      // About a twentieth of the picture, as the app's 320 px window is of a camera's frame.
      eyeWindowPx: eye ? Math.round(large(s.name)[1] * 0.055) : null,
      clippedSubject: s.clipped,
    };
    return {
      photo: s.id,
      status: "done",
      facts,
      assessment: {
        // No stars until the visitor turns on Stars by sharpness, whatever the app gave: stars are the user's.
        suggestion: { verdict: s.verdict, reasons: s.reasons, stars: 0, why: s.why },
        subjectVsBest: s.subjectVsBest,
        eyeVsBest: s.eyeVsBest,
        eyeVsSubject: s.eyeVsSubject,
        subjectVsBackground: s.subjectVsBackground,
        eyeSoft: s.reasons.some((r) => r === "soft" || r === "soft-eye"),
        // The app's own figure for the burst. A name that is not one of the burst's guesses (one
        // corrected by hand) has none, and the app then shows the name alone.
        species: s.species && s.p !== null ? [guess(s.species, s.p)] : [],
        speciesConfident: s.species !== null && s.p !== null,
        rank: s.rank ?? null,
        pick: s.pick,
        pile: s.verdict === "reject" ? "reject" : "keep",
      },
    };
  });
}

// ----- Pictures: the site's own web photos, by address ---------------------------------------------

/** The site's photo and clip folders beside the demo's (`/app/`, `/photos/`, `/clips/`). */
const PHOTOS = new URL("../photos/", document.baseURI).pathname;
const CLIP_FILES = new URL("../clips/", document.baseURI).pathname;
const url = (name: Name, width: number) => `${PHOTOS}${name}-${width}.webp?v=${sizes[name].v}`;
/** The widest one the viewer takes, and its width (the 6192 px one is past what some graphics cards hold). */
const large = (name: Name): [string, number] => {
  const w = Math.max(...sizes[name].widths.filter((x) => x <= 2800));
  return [url(name, w), w];
};
const small = (name: Name) => url(name, sizes[name].widths.find((w) => w >= 600) ?? sizes[name].widths[0]);
/** A photo for any id: its own, or one of them for the mock's other pictures. */
const nameOf = (id: number): Name => byId.get(id)?.name ?? SHOTS[Math.abs(id * 5) % SHOTS.length].name;

/** The app asks for a clip's picture as photo 9000 + the clip's id. */
const clipPicture = (id: number) => {
  const clip = CLIPS.find((c) => 9000 + c.id === id);
  return clip ? `${CLIP_FILES}${clip.file}.jpg` : null;
};
export const imageUrl = (id: number) => clipPicture(id) ?? large(nameOf(id))[0];
export const thumbUrl = (id: number) => clipPicture(id) ?? small(nameOf(id));
/** A card's thumbnails: one photo per burst of the days by the water, so the card reads as one outing.
 * The search's scene is left out: nine photos of one bird. */
const CARD: Name[] = SHOTS.filter((s) => !country(s.event) && !s.words && (s.pick || (s.rank === undefined && s.verdict !== "reject"))).map((s) => s.name);
export const cardThumbUrl = (index: number) => small(CARD[Math.abs(index) % CARD.length]);
/** The app's portrait is a square cut around the animal; here the whole photo, which `aim` centres on
 * it. The `#p` marks it as a portrait for `aim`'s rules (the grid's tiles keep their own crop). */
export const portraitUrl = (id: number) => `${small(nameOf(id))}#p`;

/** Where a portrait fills a square (a species card, a pack, a subject tile), the crop is the part
 * with the animal in it, by one style rule per photo. */
function aim() {
  const rules = SHOTS.filter((s) => s.box).map((s) => {
    const wide = sizes[s.name].width >= sizes[s.name].height;
    const centre = wide ? (s.box![0] + s.box![2]) / 2 : (s.box![1] + s.box![3]) / 2;
    // A square shows two thirds of the long side: where it starts, as CSS counts positions.
    const at = `${Math.round(Math.min(1, Math.max(0, (centre * 1.5 - 0.5) / 0.5)) * 100)}%`;
    const position = wide ? `${at} 50%` : `50% ${at}`;
    return `img[src$="#p"][src*="/${s.name}-"]{object-position:${position}}.subj[style*="/${s.name}-"]{background-position:${position}!important}`;
  });
  const style = document.createElement("style");
  style.textContent = rules.join("\n");
  document.head.append(style);
}
aim();

/** How much of the photo's long side the 320 px eye crop shows. The app shows 320 px of the camera's
 * frame (a twentieth); the web photos are smaller, so the crop is wider to stay sharp. */
const EYE_SPAN = 0.125;

/** The eye crop is the photo itself, placed by `eyeStyle`: the address carries where the eye is. */
export function eyeUrl(id: number, at: Eye | null): string {
  const name = nameOf(id);
  const [x, y] = at ?? [0.5, 0.5];
  return `${large(name)[0]}#eye=${x},${y},${sizes[name].width / sizes[name].height}`;
}

/** inset.ts's `oneToOne` for an `eyeUrl` address: the photo scaled and moved so the eye is at the
 * middle of the `side` px box. Null for any other address. */
export function eyeStyle(address: string, side: number, dpr: number): string | null {
  const m = /^(.*)#eye=([\d.]+),([\d.]+),([\d.]+)$/.exec(address);
  if (!m) return null;
  const [x, y, ratio] = [Number(m[2]), Number(m[3]), Number(m[4])];
  const long = 320 / EYE_SPAN / dpr;
  const [w, h] = ratio >= 1 ? [long, long / ratio] : [long * ratio, long];
  const px = (v: number) => Math.round(v * dpr) / dpr;
  return `background-image:url("${m[1]}");background-size:${px(w)}px ${px(h)}px;background-position:${px(side / 2 - x * w)}px ${px(side / 2 - y * h)}px`;
}

// ----- Clips: the Videos view --------------------------------------------------------------------------

/** A few seconds of the maker's own clips (public/clips, cut by from_catalog.py). An event with a
 * clip shows the Videos button. */
const CLIPS: { id: number; event: number; file: string; at: string; seconds: number }[] = data.clips;
type ClipOf = (id: number, captured: string, seconds: number, verdict: VideoSummary["verdict"], stars: number, o?: Partial<VideoSummary>) => VideoSummary;
/** mock.ts's clips, made by its own `clipOf`, with the photos' camera. */
export const clips = (clipOf: ClipOf): VideoSummary[] => CLIPS.map((c) => clipOf(c.id, c.at, c.seconds, "undecided", 0, { ...CAMERA, hasProxy: false }));
export const clipEvent = (clip: number): number | null => CLIPS.find((c) => c.id === clip)?.event ?? null;
export const videoUrl = (clip: number) => `${CLIP_FILES}${CLIPS.find((c) => c.id === clip)?.file}.mp4`;

// ----- Scenes, search, the life list ------------------------------------------------------------------

const framesOf = (burst: number) => SHOTS.filter((s) => s.burst === burst);
/** A burst's scene name, as the app's scenes.rs gives it: the species most photographed in it, else
 * "No animal" and its time. */
function label(burst: number): string {
  const mine = framesOf(burst);
  const seen = new Map<string, number>();
  for (const s of mine) if (s.species) seen.set(s.species, (seen.get(s.species) ?? 0) + 1);
  const most = [...seen].sort((a, b) => b[1] - a[1])[0]?.[0];
  return most ? SPECIES[most][0] : `No animal · ${mine[0].at.slice(11, 16)}`;
}
/** Each burst's scene (one per animal in an event), and the scenes' names. */
export const sceneKey = (burst: number) => `${framesOf(burst)[0].event}:${label(burst)}`;
export const SCENE_NAME: Record<string, string> = Object.fromEntries([...new Set(SHOTS.map((s) => s.burst))].map((b) => [sceneKey(b), label(b)]));

/** Scene search: the bursts that match the most of the words: an animal ("lion", "owl", "bird", "cat"),
 * or what it does ("kingfisher flying"). The app compares the words with the pictures themselves. */
export function sceneSearch(query: string, event: number | null, bursts: BurstSummary[], eventName: (id: number) => string): SceneResults {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const text = (s: Shot) => {
    const sp = s.species ? SPECIES[s.species] : null;
    return [s.name, s.words, sp?.[0], sp?.[2] === "Felidae" ? "cat" : "", sp?.[4] === "Aves" || !sp ? "bird" : "mammal"].join(" ").toLowerCase();
  };
  const mine = bursts.filter((b) => event === null || eventOf(b.photos[0]) === event);
  const matched = (b: BurstSummary) => words.filter((w) => text(byId.get(b.photos[0])!).includes(w.replace(/s$/, ""))).length;
  const most = Math.max(1, ...mine.map(matched));
  const place = (b: BurstSummary) => {
    const s = byId.get(b.photos[0])!;
    return s.words ? Number(s.name.split("-").pop()) : 0;
  };
  const hits = mine
    .filter((b) => matched(b) === most)
    .sort((a, b) => place(a) - place(b))
    .map((b, i) => {
      const photo = b.photos.find((id) => byId.get(id)!.pick) ?? b.photos[0];
      return { event: eventOf(photo)!, eventName: eventName(eventOf(photo)!), photo, orientation: 1, frames: b.photos.length, score: 0.2 - i * 0.004 };
    });
  return { hits, searched: mine.length * 2, waiting: 0, ms: 140 };
}

/** The life list's sightings of a species (mockdex.ts's key: its name in lower case): the photos with
 * the animal in them, the best first (the list's portrait is the first). */
export function sightings(key: string) {
  const seen = SHOTS.filter((s) => s.box && s.species === key);
  const worth = (s: Shot) => (s.id === s.event ? 0 : s.pick ? 1 : s.verdict === "keep" ? 2 : 3);
  return seen.sort((a, b) => worth(a) - worth(b)).map((s) => ({
    photo: s.id,
    event: s.event,
    verdict: "undecided",
    stars: 0,
    inRejects: false,
    byHand: false,
  }));
}

/** The life list's rows (mockdex.ts's `Curated`) for the demo's species that the app's mock has none
 * of; `known` is the mock's own names in lower case, `n` its maker of the three names. */
export function dexSpecies<N>(known: string[], n: (fr: string | null, zh: string | null, pinyin: string | null) => N) {
  return Object.entries(SPECIES)
    .filter(([key]) => !known.includes(key))
    .map(([key, [name, scientific, family, order, cls, fr, zh, pinyin]]) => {
      const codes = [...new Set(SHOTS.filter((s) => s.species === key).map((s) => country(s.event)))].filter(Boolean);
      return [name, scientific, family, order, cls === "Aves" ? "birds" : "mammals", n(fr || null, zh || null, pinyin || null), Object.fromEntries(codes.map((c) => [c, 1500])), []];
    });
}
