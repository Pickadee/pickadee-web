// Screenshots of the demo build for the website, taken in the default browser, headless, at 2x:
// public/shots/<name>.webp and <name>-<its width>.webp. `size` is the app's window (1440x900 when
// it has none). A shot with `crop` keeps one part of the window (a CSS selector).
//
//   node tools/app-demo/shots.mjs [--base http://localhost:3000/app/index.html]
//   node tools/app-demo/shots.mjs --only cull,lifelist
//   node tools/app-demo/shots.mjs --look "?screen=cull&event=1" "wait:1200;key:z;wait:1500" out.png
//
// A step is `click:<a button's name>`, `key:<key>`, `wait:<ms>` or `js:<code>`, as in the app's own
// tools/ui-sweep, or `zoom:<x>,<y>,<wheel px>` (Ctrl+wheel there). It fails when the page asks another
// host for anything or logs an error.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { app, web } from "./vite.config.mjs";

const { connect, defaultBrowser } = await import(pathToFileURL(path.join(app, "tools", "ui-sweep", "cdp.mjs")).href);
const arg = (n, d) => (process.argv.includes(`--${n}`) ? process.argv[process.argv.indexOf(`--${n}`) + 1] : d);
const base = arg("base", "http://localhost:3000/app/index.html");
const [W, H] = [1440, 900];
// `--look` at another window size: --size 1200x750.
const LOOK = arg("size") ? arg("size").split("x").map(Number) : [W, H];
// A whole window on the page: smaller than the app opens at, so it reads on a small screen.
const SMALL = [1200, 750];
// The help pages' column is narrower still: the smallest window the app opens at.
const HELP = [1024, 700];

const SHOTS = [
  // The owls, as the demo's still picture: the size of the demo's own window, as a visitor's demo opens.
  { name: "cull-demo", query: "?screen=cull&event=4&bursts", steps: ["wait:1500"] },
  // The same on a phone, its panels stacked (phone.css).
  { name: "cull-phone", query: "?screen=cull&event=4", steps: ["wait:1500"], size: [390, 780] },
  // The page's top image: the pick of the first event's first burst in a small window, with the animal
  // and its eye marked (as in the app's README) and the photo zoomed on the animal with Ctrl+wheel
  // from its lower left corner, so the bird fills the view. Nothing is cropped: it is the window as it is.
  { name: "cull", query: "?screen=cull&event=1", size: SMALL, steps: ["wait:1500", "click:Show the eye and the animal (B)", "wait:600", "zoom:140,600,-100", "zoom:140,600,-150", "wait:1200"] },
  // The import panel before and during a copy. The finished one is not on the page: it is nearly empty.
  { name: "card-1", query: "?screen=import", steps: ["wait:1200"], size: [1440, 760], crop: ".drawer" },
  // A fast card reader (190 MB/s).
  { name: "card-2", query: "?scenario=importing-fast", steps: ["wait:700", "click:Show the import", "wait:900"], size: [1440, 760], crop: ".drawer" },
  { name: "lifelist", query: "?screen=lifelist", size: SMALL, steps: ["wait:900"] },
  { name: "search", query: "?screen=search&q=kingfisher%20flying", size: SMALL, steps: ["wait:1200"] },

  // The help pages' pictures, each named in a page of help/.
  // A burst of five, three kept and two rejected, on a frame that has its species.
  { name: "help-burst", query: "?screen=cull&event=4", size: HELP, steps: ["wait:1000", ...Array(5).fill("key:ArrowUp"), "wait:300", "key:ArrowRight", "wait:900"] },
  { name: "help-keys", query: "?screen=cull&event=4", size: HELP, steps: ["wait:1000", "key:?", "wait:600"] },
  // A bird: only a bird's eye is found, and the page says so.
  { name: "help-sharpness", query: "?screen=cull&event=1", size: HELP, steps: ["wait:1000", "key:ArrowDown", "wait:900"] },
  { name: "help-settings", query: "?screen=cull&event=4", size: HELP, steps: ["wait:900", "click:Settings", "wait:900"] },
  { name: "help-import", query: "?screen=import", size: HELP, steps: ["wait:1200"] },
  // Every burst of the event accepted, then its rejects in the grid.
  { name: "help-rejects", query: "?screen=cull&event=4", size: HELP, steps: ["wait:1000", ...Array(9).fill("key:ArrowUp"), "wait:300", ...Array(8).fill(["key:Enter", "wait:350"]).flat(), "key:g", "wait:700", "click:Rejected7", "wait:900"] },
  { name: "help-lifelist", query: "?screen=lifelist", size: HELP, steps: ["wait:900"] },
];

const browser = defaultBrowser();
const port = 9400 + Math.floor(Math.random() * 400);
const profile = path.join(tmpdir(), `pickadee-demo-shots-${port}`);
const proc = spawn(browser, ["--headless=new", `--remote-debugging-port=${port}`, "--hide-scrollbars", "--mute-audio", "--no-first-run", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page;
for (let i = 0; i < 60 && !page; i++) {
  try {
    page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
  } catch {
    await sleep(200);
  }
}
if (!page) throw new Error(`${browser} did not start, or is not built on Chromium.`);
const { send, on, evaluate, click, key, close } = await connect(page.webSocketDebuggerUrl);

const problems = [];
const host = new URL(base).host;
on("Runtime.exceptionThrown", (p) => problems.push(`exception: ${p.exceptionDetails?.exception?.description?.split("\n")[0]}`));
on("Log.entryAdded", (p) => p.entry.level === "error" && !/favicon/.test(p.entry.url ?? "") && problems.push(`console: ${p.entry.text.slice(0, 200)} ${p.entry.url ?? ""}`));
on("Runtime.consoleAPICalled", (p) => p.type === "error" && problems.push(`console.error: ${p.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300)}`));
on("Network.requestWillBeSent", (p) => {
  const u = new URL(p.request.url);
  if (/^https?:$/.test(u.protocol) && u.host !== host) problems.push(`asks another host: ${p.request.url.slice(0, 200)}`);
});
on("Network.loadingFailed", (p) => !p.canceled && problems.push(`request failed: ${p.errorText} ${p.requestId}`));
on("Network.responseReceived", (p) => p.response.status >= 400 && !/favicon/.test(p.response.url) && problems.push(`${p.response.status}: ${p.response.url}`));
for (const d of ["Page", "Runtime", "Log", "Network"]) await send(`${d}.enable`);
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 2, mobile: false });
await send("Emulation.setFocusEmulationEnabled", { enabled: true });

/** Every picture on screen has loaded, CSS backgrounds too (they are the eye crops). */
async function settled() {
  for (let i = 0; i < 100; i++) {
    const done = await evaluate(`document.readyState === 'complete' && document.body.innerText.trim() !== '' && [...document.images].filter(i => i.getBoundingClientRect().width > 0 && i.loading !== 'lazy').every(i => i.complete)`).catch(() => false);
    if (done) break;
    await sleep(150);
  }
  await evaluate("document.fonts.ready.then(() => 1)").catch(() => {});
  await sleep(900);
}

async function show({ query, steps, size = [W, H] }) {
  await send("Emulation.setDeviceMetricsOverride", { width: size[0], height: size[1], deviceScaleFactor: 2, mobile: false });
  // The app remembers its view and marks: each shot starts as a first visit does, whatever came before it.
  await send("Storage.clearDataForOrigin", { origin: new URL(base).origin, storageTypes: "local_storage" });
  await send("Page.navigate", { url: base + query });
  await settled();
  for (const s of steps) {
    const [kind, ...rest] = s.split(":");
    const v = rest.join(":");
    if (kind === "click") {
      const why = await click(v);
      if (why) problems.push(`${query}: ${why}`);
      await sleep(300);
    } else if (kind === "key") {
      await key(v);
      await sleep(200);
    } else if (kind === "zoom") {
      // Ctrl+wheel at a point of the window, as a visitor zooms the photo: "zoom:x,y,pixels of wheel" (up is negative).
      const [x, y, deltaY] = v.split(",").map(Number);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
      await send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY, modifiers: 2 });
      await sleep(300);
    } else if (kind === "wait") await sleep(Number(v));
    else if (kind === "js") await evaluate(v);
  }
  await settled();
  // The pointer rests off the page, so nothing is shown hovered.
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });
  await sleep(300);
  return Buffer.from((await send("Page.captureScreenshot", { format: "png" })).result.data, "base64");
}

try {
  if (process.argv.includes("--look")) {
    // An optional "x,y,w,h" (page px) keeps that part only, at full size.
    const [query, steps, file, part] = process.argv.slice(process.argv.indexOf("--look") + 1);
    const png = await show({ query, steps: steps ? steps.split(";") : [], size: LOOK });
    const [left, top, width, height] = (part && !part.startsWith("--") ? part : "").split(",").map((v) => Number(v) * 2);
    await (width ? sharp(png).extract({ left, top, width, height }) : sharp(png).resize(LOOK[0])).png().toFile(file);
    console.log(await evaluate("document.body.innerText.replace(/\\n+/g, ' | ').slice(0, 1500)"));
    console.log(await evaluate("[...document.querySelectorAll('button, [role=button], [role=tab]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('aria-label') || e.title || e.textContent.trim()).join(' · ')"));
  } else {
    const out = path.join(web, "public", "shots");
    mkdirSync(out, { recursive: true });
    for (const s of SHOTS.filter((x) => !arg("only") || arg("only").split(",").includes(x.name))) {
      const png = await show(s);
      const box = s.crop && JSON.parse(await evaluate(`JSON.stringify(document.querySelector(${JSON.stringify(s.crop)}).getBoundingClientRect())`));
      const part = box ? { left: Math.round(box.x * 2), top: Math.round(box.y * 2), width: Math.round(box.width * 2), height: Math.round(box.height * 2) } : null;
      const full = part ? await sharp(png).extract(part).png().toBuffer() : png;
      const wide = part ? Math.round(box.width) : (s.size?.[0] ?? W);
      await sharp(full).webp({ quality: 82 }).toFile(path.join(out, `${s.name}.webp`));
      // A help page has one file for every screen: Markdown names one, and a click shows it large.
      if (s.size !== HELP) await sharp(full).resize(wide).webp({ quality: 82 }).toFile(path.join(out, `${s.name}-${wide}.webp`));
      console.log(`${s.name}.webp`, part ? `${wide} x ${Math.round(box.height)}` : "");
    }
  }
} finally {
  close();
  const gone = new Promise((r) => proc.once("exit", r));
  proc.kill();
  await gone;
  // Edge lets go of its profile a moment after it ends; a leftover in the temp folder is no failure.
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  } catch {}
}
if (problems.length) {
  console.error(`\nProblems:\n  ${[...new Set(problems)].join("\n  ")}`);
  process.exit(1);
}
