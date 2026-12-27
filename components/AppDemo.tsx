"use client";

import { useEffect, useRef, useState } from "react";
import { Shot } from "./Shot";

// The owls: a burst with its pick and a soft frame to compare (tools/app-demo/picks.json).
// The folder, not its index.html: Vercel answers that one with "not found". `next dev` only knows the file.
const DEMO = `/app/${process.env.NODE_ENV === "development" ? "index.html" : ""}?screen=cull&event=4&bursts`;
/** The app is laid out for a window at least this wide; a narrower box shows it scaled down. */
const WIDTH = 1120;

/** The real app, built for the browser with demo photos (tools/app-demo). It loads when asked, so the page stays light and the wheel keeps scrolling the page. */
export function AppDemo() {
  const [run, setRun] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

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

  return (
    <div className="demo__desk">
      <div className="wrap demo__head">
        <h2>Try it <em>here</em></h2>
        <p>This is Pickadee itself running in your browser on demo photos. It is set to reject frames under 60% of their burst&rsquo;s sharpest, a line you choose in Settings.</p>
        <button type="button" className="button" onClick={() => setRun((n) => n + 1)}>{run ? "Start again" : "Start the demo"}</button>
      </div>
      <div className="demo__window" ref={box}>
        {run ? (
          <iframe key={run} ref={frame} src={DEMO} title="Pickadee, running on demo photos" onLoad={() => frame.current?.focus({ preventScroll: true })} />
        ) : (
          <button type="button" onClick={() => setRun(1)} aria-label="Start the demo">
            <Shot name="cull-demo" alt="" />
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
    </div>
  );
}
