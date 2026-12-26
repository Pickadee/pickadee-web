// Builds the Pickadee app's own UI (pickadee-desktop/ui) as a static web page running on its mock
// backend with the website's photos (plugin.mjs, demo.ts). Vite and the Svelte plugin are the app's
// own, from its node_modules; nothing is written into the app's folder.
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import pickadeeDemo from "./plugin.mjs";

const here = import.meta.dirname;
export const web = path.resolve(here, "..", "..");
/** The app's checkout: beside the website's, or where PICKADEE_DESKTOP says. */
export const app = path.resolve(process.env.PICKADEE_DESKTOP ?? path.join(web, "..", "pickadee-desktop"));
export const out = path.join(web, "public", "app");

const need = createRequire(path.join(app, "package.json"));
/** A package of the app's, e.g. its Vite. */
export const appPackage = (name) => import(pathToFileURL(need.resolve(name)).href);

/** @returns {Promise<import("vite").InlineConfig>} */
export async function config() {
  const { svelte } = await appPackage("@sveltejs/vite-plugin-svelte");
  return {
    configFile: false,
    root: path.join(app, "ui"),
    // Relative addresses, so the page works at /app/ on the site and in any folder of any host.
    base: "./",
    cacheDir: path.join(here, ".vite"),
    publicDir: false,
    plugins: [pickadeeDemo({ app, web }), svelte({ configFile: path.join(app, "svelte.config.js") })],
    // As the app's own build: no path of this computer in the page.
    define: { __REPO__: JSON.stringify("") },
    clearScreen: false,
    server: { host: "127.0.0.1", port: 1447, strictPort: true, fs: { allow: [app, web] } },
    build: { outDir: out, emptyOutDir: true, target: "es2022" },
  };
}

export default config;
