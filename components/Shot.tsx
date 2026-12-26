import { release } from "@/lib/site";

/** A screenshot of the real app, taken from its demo build (tools/app-demo): the window at `width` x `height`, or one part of it, and the same at twice the size. With `open`, a click or a tap opens the larger one: a whole window can't be read on a phone. */
export function Shot({ name, alt, shown = "(min-width: 1600px) 1440px, 94vw", width = 1440, height = 900, eager, open }: { name: string; alt: string; shown?: string; width?: number; height?: number; eager?: boolean; open?: boolean }) {
  const v = `?v=${release.version}`;
  const img = (
    <img
      className="shot"
      src={`/shots/${name}-${width}.webp${v}`}
      srcSet={`/shots/${name}-${width}.webp${v} ${width}w, /shots/${name}.webp${v} ${2 * width}w`}
      sizes={shown}
      width={width}
      height={height}
      // Never shown larger than it was taken.
      style={{ maxWidth: width }}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "sync" : "async"}
    />
  );
  return open ? <a className="shot-link" href={`/shots/${name}.webp${v}`} style={{ maxWidth: width }} title="Open at full size">{img}</a> : img;
}
