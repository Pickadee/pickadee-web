"use client";

import { useEffect, useRef, useState } from "react";
import sizes from "@/lib/photo-sizes.json";
import { Photo } from "./Photo";

const FULL = { url: `/photos/kingfisher-6-6192.webp?v=${sizes["kingfisher-6"].v}`, width: 6192, height: 4128 };
/** The kingfisher's eye, as a fraction of the photo (where Pickadee's engine found it, tools/app-demo/shots.json).
 * A bird, because the app finds the eye of birds only. The frame is the one Pickadee measured the sharpest eye
 * on, of every kingfisher frame of that outing in the maker's catalog. */
const EYE = { x: 0.4313, y: 0.4242 };
const STEP = 0.01;

/** The kingfisher with a lens on it that shows the photo at 100%, one photo pixel per screen pixel. */
export function EyeLens() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [spot, setSpot] = useState(EYE);
  const [ratio, setRatio] = useState(1);
  /** The photo as the page already shows it: the lens holds that, enlarged, until the full-size file is in. */
  const [small, setSmall] = useState("");

  useEffect(() => {
    setRatio(window.devicePixelRatio || 1);
    // The full-size photo is the page's largest file: fetch it only as the section comes near.
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    seen.observe(box.current!);
    const img = box.current!.querySelector("img")!;
    const shown = () => setSmall(img.currentSrc);
    if (img.complete && img.currentSrc) shown();
    else img.addEventListener("load", shown);
    return () => {
      seen.disconnect();
      img.removeEventListener("load", shown);
    };
  }, []);

  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const point = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    setSpot({ x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) });
  };
  const nudge = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
    if (!by) return;
    e.preventDefault();
    setSpot((s) => ({ x: clamp(s.x + by[0]), y: clamp(s.y + by[1]) }));
  };

  const w = FULL.width / ratio;
  const h = FULL.height / ratio;

  return (
    <div
      className="lens-photo"
      ref={box}
      tabIndex={0}
      role="group"
      aria-label="Photo of a kingfisher with a lens on it. The arrow keys move the lens."
      onPointerMove={point}
      onPointerDown={point}
      onPointerLeave={(e) => e.pointerType === "mouse" && setSpot(EYE)}
      onKeyDown={nudge}
    >
      <Photo name="kingfisher-6" alt="A common kingfisher perched on the tip of a pale stick in the sun, small in the photo, seen from the side" shown="(min-width: 1000px) 72vw, 100vw" />
      <div
        className="lens"
        style={{
          left: `${spot.x * 100}%`,
          top: `${spot.y * 100}%`,
          // Under a finger the lens stands beside its spot (site.css), on the side with more room.
          ["--dir" as string]: spot.x > 0.5 ? -1 : 1,
          backgroundImage: [near && `url(${FULL.url})`, small && `url("${small}")`].filter(Boolean).join(", ") || undefined,
          backgroundSize: `${w}px ${h}px`,
          backgroundPosition: `calc(var(--lens) / 2 - ${spot.x * w}px) calc(var(--lens) / 2 - ${spot.y * h}px)`,
        }}
      >
        <span>100%</span>
      </div>
    </div>
  );
}
