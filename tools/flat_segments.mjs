// Run after `next build`. On Windows the build writes the files a page preloads into nested
// folders (out/docs/__next.!x/docs/y.txt), but the browser asks for one flat name
// (out/docs/__next.!x.docs.y.txt) and gets a 404 for each link it preloads. This copies every such
// file to the name that is asked for.
// shortcut: works around Next 16.5.3 on Windows; drop it once a build leaves no __next.* folder in out/.
import { cpSync, readdirSync } from "node:fs";
import path from "node:path";

let copied = 0;
function flatten(root, dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) flatten(root, p);
    else {
      cpSync(p, `${root}.${path.relative(root, p).split(path.sep).join(".")}`);
      copied++;
    }
  }
}
function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) flatten(p, p);
    else walk(p);
  }
}
walk(path.resolve("out"));
console.log(`${copied} preload files copied to the names the browser asks for`);
