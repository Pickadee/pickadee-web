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

/** The red-whiskered bulbul: the drawing in pickadee-desktop/src-tauri/icons/bulbul.svg, without its tile. */
export function Bulbul({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M-2 64C2 52 10 45 20 40.5L40 46 48 64Z" fill="#7b6151" />
      <path d="M43 43C46.5 50 48 57 47 64H29C29 56.5 31 50.5 34 46Z" fill="#fbf7ef" />
      <path d="M46 30.8Q51.5 31 56 34.5 51 36 46.5 36.6Z" fill="#1f1815" stroke="#1f1815" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M28 4.5C28.5 12 33.5 18.5 40.5 22.5 44.5 25 46.8 28.5 47 31.5 47.2 36.5 45.5 41 41.5 44 36 47.5 27 47 21.5 42 18 38.5 18 31.5 20 26.5 21.8 20 24 11 28 4.5Z" fill="#1f1815" stroke="#1f1815" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M27 39.5C28.5 36 34 35.2 39.5 36 43 36.6 44.3 39 42.3 41.2 38.5 44.5 29.5 44.3 27 39.5Z" fill="#fbf7ef" />
      <path d="M28 33.6C31 32.2 34.6 33 36.4 35.6 33.6 37.6 30 37.6 27.6 36 27.2 35.1 27.4 34.2 28 33.6Z" fill="#e8463a" stroke="#e8463a" strokeWidth=".8" strokeLinejoin="round" />
      <circle cx="39" cy="30.2" r="2.5" fill="#0b0807" stroke="#5b463b" strokeWidth=".7" />
      <circle cx="39.9" cy="29.3" r=".95" fill="#fff" />
    </svg>
  );
}
