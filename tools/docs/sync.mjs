// Checks the help pages in help/ and writes what is derived from them: content/ (the pages, the
// sidebar order, the help home page), a plain Markdown copy of each page, llms.txt, and the copy
// the app's MCP server answers from (src-tauri/src/help_pages.rs in pickadee-desktop).
//
//   node tools/docs/sync.mjs
//
// The pages are plain Markdown, one question a page, listed in help/sections.json. The deploy host
// has no pickadee-desktop: there the app's copy is left out.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const guide = path.join(web, "help");
const app = path.join(process.env.PICKADEE_DESKTOP || path.join(web, "../pickadee-desktop"), "src-tauri/src");

const book = JSON.parse(readFileSync(path.join(guide, "sections.json"), "utf8"));
const problems = [];
// A picture is a paragraph of its own, ![what it shows](/shots/help-burst.webp), served from public/.
// Only the site shows it: the plain copy and the app's copy are read as text, and leave it out.
const PICTURE = /\n\n!\[([^\]]*)\]\(([^)]*)\)(?=\n|$)/g;
/** A page's front matter (title and description) and its text without it. */
function read(dir, slug) {
  const file = path.join(guide, dir, `${slug}.md`);
  if (!existsSync(file)) return problems.push(`${dir}/${slug}.md is listed in sections.json but missing`), null;
  const text = readFileSync(file, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const head = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const field = (name) => new RegExp(`^${name}:\\s*(.+)$`, "m").exec(head?.[1] ?? "")?.[1].trim().replace(/^(["'])(.*)\1$/, "$2");
  const title = field("title"), description = field("description");
  if (!title || !description) problems.push(`${dir}/${slug}.md needs a title and a description in its front matter`);
  // The pages are read as MDX by the site and as plain text by agents: keep them to plain Markdown.
  const prose = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  if (text.includes('"##')) problems.push(`${dir}/${slug}.md has "##, which ends a string in the app's copy`);
  if (/[<>{}]/.test(prose)) problems.push(`${dir}/${slug}.md has one of < > { } outside code`);
  for (const [, alt, to] of prose.matchAll(PICTURE)) {
    if (!alt.trim()) problems.push(`${dir}/${slug}.md shows ${to} without saying what it is: ![what it shows](${to})`);
    if (!to.startsWith("/") || !existsSync(path.join(web, "public", to))) problems.push(`${dir}/${slug}.md shows ${to}, which is not a file in public/`);
  }
  if (prose.replace(PICTURE, "").includes("![")) problems.push(`${dir}/${slug}.md has a picture inside a paragraph or a list: put a blank line before and after it`);
  const bare = text.replace(PICTURE, "");
  return { dir, slug, title, description, text, bare, body: bare.slice(head?.[0].length ?? 0).trim() };
}
const sections = book.sections.map((s) => ({ ...s, pages: s.pages.map(([slug, label]) => ({ label, ...read(s.dir, slug) })).filter((p) => p.slug) }));
// A link must lead to a page that exists.
const known = new Set(sections.flatMap((s) => s.pages.map((p) => `/docs/${p.dir}/${p.slug}`)));
for (const s of sections) for (const p of s.pages) for (const [, to] of p.text.matchAll(/\]\((\/docs\/[^)#\s]*)/g)) if (!known.has(to.replace(/\/$/, ""))) problems.push(`${p.dir}/${p.slug}.md links to ${to}, which is not a page`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const content = path.join(web, "content"), plain = path.join(web, "public/docs");
// Only what changed is written, and only what no longer belongs is deleted (at the end): emptying the folders
// first made a running `next dev` lose a section, and every help page answered with an error.
const written = new Set();
const write = (file, text) => {
  written.add(file);
  if (existsSync(file) && readFileSync(file, "utf8") === text) return;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
};
// No "last updated" line: without the app's history here, it would show the day of the copy.
const meta = (entries) => `// Written by tools/docs/sync.mjs from sections.json.\nexport default ${JSON.stringify(Object.fromEntries([["*", { theme: { timestamp: false } }], ...entries]), null, 2)};\n`;

// The help home page: every question, by section.
const home = [`---\ntitle: ${book.title}\ndescription: ${book.intro}\n---\n`, `# ${book.title}\n`, `${book.intro}\n`];
for (const s of sections) home.push(`## ${s.title}\n`, s.pages.map((p) => `- [${p.title}](/docs/${p.dir}/${p.slug})`).join("\n") + "\n");
write(path.join(content, "index.md"), home.join("\n"));
write(path.join(content, "_meta.js"), meta([["index", "Help home"], ...sections.map((s) => [s.dir, s.title])]));
for (const s of sections) {
  write(path.join(content, s.dir, "_meta.js"), meta(s.pages.map((p) => [p.slug, p.label])));
  for (const p of s.pages) {
    write(path.join(content, p.dir, `${p.slug}.md`), p.text);
    write(path.join(plain, p.dir, `${p.slug}.md`), `# ${p.title}\n\n${p.body.replace(/^# .*\n+/, "")}\n`);
  }
}
// What an earlier run wrote for a page or a section that is gone.
for (const dir of [content, plain]) for (const name of readdirSync(dir, { recursive: true })) {
  const old = path.join(dir, name);
  if (![...written].some((f) => f === old || f.startsWith(old + path.sep))) rmSync(old, { recursive: true, force: true });
}

// The app's copy: Rust source, so that the app builds without this folder.
if (existsSync(app)) {
  const pages = sections.flatMap((x) => x.pages).map((p) => [`${p.dir}/${p.slug}`, p.bare]).sort(([a], [b]) => (a < b ? -1 : 1));
  const rust = `// The website's help pages. Written by \`npm run docs\` in pickadee-web, from its help folder: don't edit.\n[\n${pages.map(([id, text]) => `(${JSON.stringify(id)}, r##"${text}"##),\n`).join("")}]\n`;
  const file = path.join(app, "help_pages.rs");
  // Unchanged: left alone, or the app would be compiled again.
  if (!existsSync(file) || readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== rust) writeFileSync(file, rust);
}

// llms.txt (llmstxt.org): what the site is, then a link to each page's Markdown, at the site's own address.
process.loadEnvFile(path.join(web, ".env.production"));
const base = process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
const llms = [`# Pickadee\n`, `> ${book.summary}\n`];
for (const s of sections) llms.push(`## ${s.title}\n`, s.pages.map((p) => `- [${p.title}](${base}/docs/${p.dir}/${p.slug}.md): ${p.description}`).join("\n") + "\n");
write(path.join(web, "public/llms.txt"), llms.join("\n"));

const count = sections.reduce((n, s) => n + s.pages.length, 0);
console.log(`${count} help pages in ${sections.length} sections copied from ${guide}`);
