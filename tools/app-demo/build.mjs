// node tools/app-demo/build.mjs          builds public/app/ (the site serves it at /app/)
// node tools/app-demo/build.mjs --serve  the same page from a dev server at http://127.0.0.1:1447
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { hostname, userInfo } from "node:os";
import path from "node:path";
import { banned as listed } from "./private.mjs"; // git-ignored: see README.md
import { app, appPackage, config, out, web } from "./vite.config.mjs";

// The Svelte plugin reads its settings from the folder it runs in.
process.chdir(app);
const vite = await appPackage("vite");

if (process.argv.includes("--serve")) {
  const server = await vite.createServer(await config());
  await server.listen();
  server.printUrls();
} else {
  await vite.build(await config());
  // Nothing of a computer or a home may be in the page: the mock's own strings, or the computer that built it.
  const mine = [userInfo().username, hostname(), ...[app, web].flatMap((p) => [p, p.replace(/\\/g, "/"), p.replace(/\\/g, "\\\\")])];
  const banned = [...listed, ...mine];
  // The app's own list of private words (one regular expression per line, git-ignored there), when it is at hand.
  const list = path.join(app, "data", "private-words.txt");
  const words = existsSync(list) ? readFileSync(list, "utf8").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map((l) => new RegExp(l.trim(), "i")) : [];
  const files = readdirSync(out, { recursive: true }).filter((f) => /\.(js|css|html)$/.test(f));
  const found = files.flatMap((f) => {
    const text = readFileSync(path.join(out, f), "utf8");
    const lower = text.toLowerCase();
    return [...banned.filter((b) => lower.includes(b.toLowerCase())), ...words.flatMap((w, i) => (w.test(text) ? [`private word ${i + 1} of the app's list`] : []))].map((b) => `${f}: ${b}`);
  });
  if (found.length) {
    console.error(`\napp-demo: the built page still has\n  ${found.join("\n  ")}\nSee tools/app-demo/plugin.mjs.`);
    process.exit(1);
  }
  console.log(`\napp-demo: built ${out} (${files.length} text files checked for private strings, and for the ${words.length} patterns of the app's own list)`);
}
