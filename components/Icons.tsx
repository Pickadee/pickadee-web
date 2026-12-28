type IconProps = { size?: number };

const line = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const Check = ({ size = 18 }: IconProps) => (
  <svg {...line(size)}><path d="M5 12.5 10 17.5 19.5 7" /></svg>
);
export const Cross = ({ size = 18 }: IconProps) => (
  <svg {...line(size)}><path d="M6 6 18 18M18 6 6 18" /></svg>
);
export const Down = ({ size = 18 }: IconProps) => (
  <svg {...line(size)}><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" /></svg>
);

/** The logo on its tile, without its corners, for small sizes. The whole logo is public/logo.svg. */
export const Mark = ({ size }: { size: number }) => (
  <img src="/icon.svg" width={size} height={size} alt="" />
);
