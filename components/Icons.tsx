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
export const Eye = ({ size = 18 }: IconProps) => (
  <svg {...line(size)}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></svg>
);
export const Undo = ({ size = 18 }: IconProps) => (
  <svg {...line(size)}><path d="M8.5 5 4 9.5 8.5 14" /><path d="M4 9.5h10a5.5 5.5 0 0 1 0 11h-3" /></svg>
);
export const Down = ({ size = 18 }: IconProps) => (
  <svg {...line(size)}><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" /></svg>
);

/** The logo on its tile, without its corners, for small sizes. The whole logo is public/logo.svg. */
export const Mark = ({ size }: { size: number }) => (
  <img src="/icon.svg" width={size} height={size} alt="" />
);
