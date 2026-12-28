"use client";

import { useEffect, useRef, useState } from "react";
import { Cross } from "./Icons";
import { Shot } from "./Shot";

// The owls: a burst with its pick and a soft frame to compare (tools/app-demo/picks.json).
// The folder, not its index.html: Vercel answers that one with "not found". `next dev` only knows the file.
const DEMO = `/app/${process.env.NODE_ENV === "development" ? "index.html" : ""}?screen=cull&event=4`;
/** The app is laid out for a window at least this wide; a narrower box shows it scaled down. */
const WIDTH = 1120;
/** A phone, upright or on its side: the demo takes the whole screen, with its panels stacked when upright (tools/app-demo/phone.css). */
const PHONE = "(max-width: 760px), (max-height: 500px)";

/** The real app, built for the browser with demo photos (tools/app-demo). It loads when asked, so the page stays light and the wheel keeps scrolling the page. */
export function AppDemo() {
  const [run, setRun] = useState(0);
  const [phone, setPhone] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const screen = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = new ResizeObserver(([e]) => el.style.setProperty("--k", String(Math.min(1, e.contentRect.width / WIDTH))));
    fit.observe(el);
    // Scrolling away gives the keys back to the page. The demo stays as it was left: a click in it goes on.
    const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting && document.activeElement === frame.current) frame.current?.blur(); });
    seen.observe(el);
    return () => { fit.disconnect(); seen.disconnect(); };
  }, []);

  useEffect(() => { if (run && phone) screen.current?.showModal(); }, [run, phone]);

  const start = () => {
    setPhone(matchMedia(PHONE).matches);
    setRun((n) => n + 1);
  };
  const app = (address: string) => <iframe key={run} ref={frame} src={address} title="Pickadee, running on demo photos" onLoad={() => frame.current?.focus({ preventScroll: true })} />;

  return (
    <>
      <div className="wrap demo__head">
        <h2>Try it <em>here</em></h2>
        <p>This is Pickadee itself, on photos shrunk to load fast. The app opens your raws at full size. The demo is set to reject frames under 60% of their burst&rsquo;s sharpest, a line you choose in Settings. <span className="demo__tall">Pickadee is made for a computer: here its panels are stacked to fit your phone.</span></p>
        <button type="button" className="button" onClick={start}>{run ? "Start again" : "Start the demo"}</button>
      </div>
      <div className="demo__window" ref={box}>
        {run && !phone ? (
          app(`${DEMO}&bursts`)
        ) : (
          <button type="button" onClick={start} aria-label="Start the demo">
            <span className="demo__wide"><Shot name="cull-demo" alt="" /></span>
            <span className="demo__tall"><Shot name="cull-phone" alt="" shown="320px" width={390} height={780} /></span>
          </button>
        )}
      </div>
      <p className="demo__keys">
        <span><kbd>K</kbd> keep</span>
        <span><kbd>X</kbd> reject</span>
        <span><kbd>Space</kbd> take the suggestion</span>
        <span><kbd>Enter</kbd> accept the burst</span>
        <span><kbd>Z</kbd> 100% at the eye</span>
        <span><kbd>?</kbd> all keys</span>
      </p>
      {run > 0 && phone && (
        <dialog className="demo__screen" ref={screen} aria-label="Pickadee demo" onClose={() => setRun(0)}>
          {app(DEMO)}
          <button type="button" onClick={() => screen.current?.close()} aria-label="Close the demo"><Cross /></button>
        </dialog>
      )}
    </>
  );
}
