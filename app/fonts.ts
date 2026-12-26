import localFont from "next/font/local";

// The app's own typefaces, from pickadee-desktop/docs/design/system (SIL Open Font License).
// The home page and the help pages have a layout each, so the faces are declared once here.
const display = localFont({
  variable: "--display",
  src: [
    { path: "./fonts/space-grotesk-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/space-grotesk-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/space-grotesk-latin-700-normal.woff2", weight: "700" },
  ],
});
const text = localFont({
  variable: "--text-face",
  src: [
    { path: "./fonts/inter-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/inter-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/inter-latin-600-normal.woff2", weight: "600" },
  ],
});
const mono = localFont({
  variable: "--mono",
  preload: false,
  src: [{ path: "./fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500" }],
});

/** The three faces as CSS variables, for the `<html>` of each layout. */
export const faces = `${display.variable} ${text.variable} ${mono.variable}`;
