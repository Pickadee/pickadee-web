"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Cross, Eye, Undo } from "./Icons";
import { Photo, type PhotoName } from "./Photo";

type Verdict = "keep" | "reject";

/** What Pickadee says of each of these photos, with its Keep cut-off at 60% as in the demo (tools/app-demo/shots.json,
 * which from_catalog.py asks of the app itself). `eye` is where to look, in % of the photo. */
const SHOTS: { name: PhotoName; animal: string; alt: string; verdict: Verdict; reason: string; eye: [number, number] }[] = [
  { name: "elephants-1", animal: "African elephant", alt: "An elephant standing in green bush, both tusks showing", verdict: "keep", reason: "Passes every check", eye: [55, 34] },
  { name: "owl-2", animal: "African scops owl", alt: "A small grey owl on a stump at night, its yellow eyes on the camera", verdict: "reject", reason: "Soft eye, 42%", eye: [55.1, 55.1] },
  { name: "robin-3", animal: "European robin", alt: "A robin on the tip of a dead branch, small in the photo and not quite in focus", verdict: "reject", reason: "Missed focus", eye: [46.4, 38.3] },
  { name: "cranes-1", animal: "Grey crowned crane", alt: "A grey crowned crane walking on sand, its golden crest raised", verdict: "keep", reason: "Passes every check", eye: [37, 41] },
  { name: "waders-4", animal: "Common redshank", alt: "A redshank standing in shallow water, seen from the side", verdict: "reject", reason: "Soft eye, 40%", eye: [38.2, 38] },
  { name: "weavers-1", animal: "Speke's weaver", alt: "A yellow weaver with a black face, standing on a rock", verdict: "keep", reason: "Sharpest of its burst", eye: [68, 27] },
  { name: "lions-3", animal: "Lion", alt: "A young lion looking at the camera, the grass behind it out of focus", verdict: "keep", reason: "Sharpest of its burst", eye: [57, 53.2] },
  { name: "coots-2", animal: "Eurasian coot", alt: "A coot on the water with its head down, pulling at weed", verdict: "reject", reason: "Soft eye, 57%", eye: [82.5, 32.7] },
];

const ZOOM = 3.2;
/** Where the zoomed view is centred, in % of the photo: on the eye, as far as the photo's edges allow. */
const centre = (eye: number) => Math.min(100 - 50 / ZOOM, Math.max(50 / ZOOM, eye));

export function Trial() {
  const section = useRef<HTMLElement>(null);
  const inView = useRef(false);
  const [given, setGiven] = useState<Verdict[]>([]);
  const [zoomed, setZoomed] = useState(false);

  const at = given.length;
  const shot = SHOTS[at];
  const agreed = given.filter((v, i) => v === SHOTS[i].verdict).length;

  const decide = useCallback((verdict: Verdict) => {
    setGiven((g) => (g.length < SHOTS.length ? [...g, verdict] : g));
    setZoomed(false);
  }, []);
  const undo = useCallback(() => {
    setGiven((g) => g.slice(0, -1));
    setZoomed(false);
  }, []);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), { rootMargin: "-35% 0px" });
    seen.observe(section.current!);
    const key = (e: KeyboardEvent) => {
      if (!inView.current || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (k !== "z" || e.shiftKey) return;
        undo();
      } else if (k === "k") decide("keep");
      else if (k === "x") decide("reject");
      else if (k === "z") setZoomed((z) => !z);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => {
      seen.disconnect();
      window.removeEventListener("keydown", key);
    };
  }, [decide, undo]);

  return (
    <section className="trial" ref={section}>
      <div className="trial__head">
        <h2>Try <em>eight photos</em> yourself</h2>
        <p>
          The keys are the app&rsquo;s own: <kbd>K</kbd> keeps, <kbd>X</kbd> rejects, <kbd>Z</kbd> goes to the eye.
        </p>
      </div>

      <div className="desk">
        <div className={shot ? "desk__stage" : "desk__stage desk__stage--done"}>
          {shot ? (
            <div className="desk__photo" key={shot.name}>
              <Photo
                name={shot.name}
                alt={shot.alt}
                shown="(min-width: 1200px) 1120px, 100vw"
                style={{
                  transformOrigin: `${centre(shot.eye[0])}% ${centre(shot.eye[1])}%`,
                  transform: zoomed ? `translate(${50 - centre(shot.eye[0])}%, ${50 - centre(shot.eye[1])}%) scale(${ZOOM})` : undefined,
                }}
              />
            </div>
          ) : (
            <div className="desk__result">
              <h3>{agreed === SHOTS.length ? "You agree on all eight." : `You agree on ${agreed} of ${SHOTS.length}.`}</h3>
              <p>Below is what Pickadee says of each one, set to reject frames under 60% of their burst&rsquo;s sharpest. In the app, it suggests and you decide.</p>
              <button className="button" type="button" onClick={() => setGiven([])}>Start again</button>
            </div>
          )}
          {/* Loaded early, so a verdict never waits for the next photo. */}
          {SHOTS[at + 1] && <div className="desk__ahead" aria-hidden="true"><Photo name={SHOTS[at + 1].name} alt="" eager shown="(min-width: 1200px) 1120px, 100vw" /></div>}
        </div>

        {/* Gone at the result, where none of them would do anything: Start again is there. */}
        {shot && (
          <div className="desk__keys">
            <button type="button" className="verdict verdict--reject" onClick={() => decide("reject")}><Cross />Reject<kbd>X</kbd></button>
            <button type="button" className="verdict verdict--keep" onClick={() => decide("keep")}><Check />Keep<kbd>K</kbd></button>
            <button type="button" className="quiet" onClick={() => setZoomed((z) => !z)} aria-pressed={zoomed}><Eye />{zoomed ? "Whole photo" : "Go to the eye"}</button>
            <button type="button" className="quiet" onClick={undo} disabled={at === 0}><Undo />Undo</button>
          </div>
        )}

        <ol className="desk__strip">
          {SHOTS.map((s, i) => {
            const mine = given[i];
            return (
              <li key={s.name} data-verdict={mine} aria-current={i === at ? "true" : undefined}>
                <Photo name={s.name} alt="" shown="150px" />
                <span className="desk__mark">
                  {mine === "keep" && <Check size={14} />}
                  {mine === "reject" && <Cross size={14} />}
                  <span className="sr">{s.animal}: {mine ?? (i === at ? "on screen" : "not decided")}</span>
                </span>
                {!shot && (
                  <span className={`desk__truth desk__truth--${s.verdict}`}>
                    <b>{s.verdict === "keep" ? "Keep" : "Reject"}</b> {s.reason}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="sr" role="status">{shot ? `Photo ${at + 1} of ${SHOTS.length}: ${shot.alt}` : `Done. You agree with Pickadee on ${agreed} of ${SHOTS.length}.`}</p>
      </div>
    </section>
  );
}
