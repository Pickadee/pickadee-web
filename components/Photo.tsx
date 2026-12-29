import sizes from "@/lib/photo-sizes.json";

export type PhotoName = keyof typeof sizes;

type Props = {
  name: PhotoName;
  alt: string;
  /** The `sizes` attribute: how wide the photo is shown. */
  shown: string;
  eager?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

/** A photo made by tools/build_photos.mjs, in whichever width the screen needs. */
export function Photo({ name, alt, shown, eager, className, style }: Props) {
  const { width, height, widths, v } = sizes[name];
  // The full-size copy is for the view at 100% only.
  const offered = widths.filter((w) => w < 5000);
  return (
    <img
      className={className}
      style={style}
      src={`/photos/${name}-${offered[Math.min(1, offered.length - 1)]}.webp?v=${v}`}
      srcSet={offered.map((w) => `/photos/${name}-${w}.webp?v=${v} ${w}w`).join(", ")}
      sizes={shown}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "sync" : "async"}
      draggable={false}
    />
  );
}
