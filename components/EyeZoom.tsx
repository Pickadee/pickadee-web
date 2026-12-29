"use client";

import { useEffect, useRef, useState } from "react";
import sizes from "@/lib/photo-sizes.json";
import { Photo } from "./Photo";

const FULL = { url: `/photos/kingfisher-6-6192.webp?v=${sizes["kingfisher-6"].v}`, width: 6192, height: 4128 };
/** The kingfisher's eye, as a fraction of the photo (where Pickadee's engine found it, tools/app-demo/shots.json).
 * The frame is the one Pickadee measured the sharpest eye
 * on, of every kingfisher frame of that outing in the maker's catalog. */
const EYE = { x: 0.4313, y: 0.4242 };
/** The animal's box and the eye box's side in photo pixels, from the same place. */
const ANIMAL = { left: 0.3847, top: 0.4091, right: 0.475, bottom: 0.5733 };
const EYE_BOX = 40;

const percent = (v: number) => `${v * 100}%`;

/** The kingfisher, fitted or at 100% at its eye (one photo pixel per screen pixel), as the app's Z key shows it,
 * with the marks the app draws on a photo (RawView.svelte there): the animal's corners and name, and its eye. */
export function EyeZoom() {
  const box = useRef<HTMLButtonElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [ratio, setRatio] = useState(1);
  /** The photo as the page already shows it: it stands in, enlarged, until the full-size file is in. */
  const [small, setSmall] = useState("");

  useEffect(() => {
    setRatio(window.devicePixelRatio || 1);
    // The full-size photo is the page's largest file: fetch it only as the section comes near.
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      new Image().src = FULL.url;
      seen.disconnect();
    }, { rootMargin: "400px" });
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

  const w = FULL.width / ratio;
  const h = FULL.height / ratio;

  return (
    <button
      type="button"
      className="zoom-photo"
      ref={box}
      aria-pressed={zoomed}
      onClick={() => setZoomed((z) => !z)}
      // The demo further down takes the keyboard as it loads: the photo takes it back under the mouse, for Z.
      onPointerEnter={(e) => e.pointerType === "mouse" && box.current!.focus({ preventScroll: true })}
      onKeyDown={(e) => e.key.toLowerCase() === "z" && setZoomed((z) => !z)}
    >
      <Photo name="kingfisher-6" alt="A common kingfisher perched on the tip of a pale stick in the sun, small in the photo, seen from the side" shown="(min-width: 1000px) 72vw, 100vw" />
      <span
        className={zoomed ? "zoom-photo__full" : "zoom-photo__fit"}
        style={zoomed ? {
          width: w,
          height: h,
          backgroundImage: [`url(${FULL.url})`, small && `url("${small}")`].filter(Boolean).join(", "),
          transform: `translate(${-EYE.x * w}px, ${-EYE.y * h}px)`,
        } : undefined}
      >
        <span
          className="found"
          aria-hidden="true"
          style={{ left: percent(ANIMAL.left), top: percent(ANIMAL.top), width: percent(ANIMAL.right - ANIMAL.left), height: percent(ANIMAL.bottom - ANIMAL.top) }}
        >
          <i /><i /><i /><i />
          {/* On the fitted photo the name would lie under the eye's tag. */}
          {zoomed && <span className="found__name">Common kingfisher</span>}
        </span>
        <span
          className="found-eye"
          style={{ left: percent(EYE.x), top: percent(EYE.y), ["--side" as string]: zoomed ? `max(16px, ${EYE_BOX / ratio}px)` : "16px" }}
        >
          <span>Eye · sharp</span>
        </span>
      </span>
      <span className="zoom-photo__tag"><kbd className="by-key">Z</kbd><kbd className="by-touch">Tap</kbd>{zoomed ? "Fit" : "100% at the eye"}</span>
    </button>
  );
}
