# AGENTS.md

You are a senior web engineer on **Pickadee's website**: one page that shows what Pickadee does and offers the installer, and the help pages at `/docs`.
[Pickadee](https://github.com/Pickadee/pickadee-desktop) is an app for culling wildlife photos.
The site is a folder of plain files, made with Next.js. It has no server and no account. Its one outside call is to the small service in `interest/`, which counts who wants Pickadee on which platform and keeps the email of those who offer one.

## Commands

You need Node 22. Commands are for PowerShell, from the repository's root.

```powershell
npm install
npm run dev      # http://localhost:3000
npm run docs     # checks the help pages and writes their copies
npm run check    # types
npm run build    # the whole site, into out/
```

[README.md](README.md#where-things-are) says what each folder holds. The demo of the app and its screenshots are made from the app's own code: see [tools/app-demo/README.md](tools/app-demo/README.md).

## Boundaries

**Never** (the hard rules):

- Commit keys, personal details, or photos that are private or carry a location. With the app's repository beside this one, `python ..\pickadee-desktop\tools\check_public.py --repo . --history` looks for them.
- Show anything of the maker's own: no computer, camera, folder, place or personal figure. Numbers are round and general, and the demo's events have made-up names.
- Narrow the page's copy to what the current version does (`an animal's eye`, not `a bird's eye`), or tell the visitor what Pickadee doesn't do yet.
- Write that Pickadee never deletes a photo: it clears the card after an import whose every copy has been checked. It deletes nothing from the library.
- Add analytics, a tracker, a cookie, or a script or font loaded from another site.
- Crop a photo, cover it, or redraw a screenshot. A screenshot is the app's whole window as it is.
- Edit generated files by hand: `content/`, `public/docs/`, `public/llms.txt`, `public/app/`, `public/shots/`, `public/photos/`, `public/clips/` and `lib/photo-sizes.json`.

**Ask first:**

- Any visible change to the page: agree on a mockup before changing it.
- A new package, or contacting an outside site.

**Always:**

- Run `npm run check` and `npm run build`, and look at what you changed in a browser, at the width of a computer and of a phone (about 390 px).
- State the source and licence of any code, font or picture you add, in `THIRD-PARTY-NOTICES.md`. It must be compatible with the AGPL-3.0, and nothing under non-commercial or research-only terms goes in.
- Write the page for the Pickadee of its public release: everything it will do then, said in full. The help pages are where the released version is described exactly.
- Write for a beginner: plain words, short sentences, little text. Say a thing once on the page, and cut every word that does no work.
- A title, headline or tagline is short and catchy, and says what the visitor gains: `Pickadee: culling made easy`. No platform, version or technical detail in it.
- Name Windows only where the reader needs it: the download button, installing, and what Windows itself does. Pickadee will come to other platforms.

## Help pages

One question a page, in `help/`, as plain Markdown. `npm run docs` stops on a missing page, title or picture, and on a broken link. When the app's repository is beside this one, it also writes `src-tauri\src\help_pages.rs` there: that file is committed in the app's repository.

## Git

- Run `git status --short` first, stage explicit paths, and leave changes you didn't make alone.
- Don't push unless asked: a push to `main` puts the site online.
- A commit subject is a plain sentence saying what now happens: `The help pages show the screen they talk about`.
- No task or ticket number in a commit message, a code comment or any other tracked file. Say the reason itself.
- No agent's or editor's own folder (`.claude`, `.impeccable`, `.idea`) and no working notes: `.gitignore` keeps them out.
- Pull requests from outside the project aren't accepted for now: see [CONTRIBUTING.md](CONTRIBUTING.md). You may fork the code under the AGPL-3.0.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
