# Pickadee's website

One page that shows what Pickadee does and offers the installer, and the help pages at `/docs`. Next.js, exported as plain files.

```powershell
npm install
npm run dev      # http://localhost:3000
npm run build    # writes the site to out/, for any web host, with the help pages and their search
npm run docs     # checks the help pages and writes their copies (the build does it too)
npm run check    # types
```

## Putting it online

A push to `main` puts the site online at [pickadee.org](https://pickadee.org), on Vercel. A push to another branch gets a
test address of its own. `.env.production` holds the site's address and `package.json` the Node.js version.

## Switching the download on

Until the installer is on GitHub, the page says "Coming soon". Once the release is public:

1. Set the version in `lib/site.ts`.
2. Set `NEXT_PUBLIC_DOWNLOAD_LIVE=true` in `.env.production` and push.

The button downloads `Pickadee_<version>_x64-setup.exe` from the release `v<version>` of `Pickadee/pickadee-desktop`.

## Photos

Every photo and clip on the site comes from the maker's own Pickadee catalog: `tools/app-demo/picks.json` names
them by their id there, grouped into the demo's events. The catalog, the raws and the clips are only read. The
web copies carry no metadata. An event is one outing with a made-up name that says no real place, and it holds
several scenes, one animal each: never name an event for an animal.

```powershell
python tools/app-demo/from_catalog.py photo-exports   # full-size exports, the clips, and tools/app-demo/shots.json
node tools/build_photos.mjs photo-exports             # the web sizes, and photos-to-approve.jpg, a sheet of them all
```

Run them on the computer that has Pickadee and its library (set `PICKADEE_LIBRARY_HOST` to reach the library's server by
another address). `photo-exports/` is git-ignored: `public/photos` and `public/clips` are what the site needs.
`tools/build_photos.mjs` lists the photos the page itself shows and removes any photo no longer listed.

Before adding a photo, look at it: wildlife only, with no building, skyline, person, vehicle or sign in the frame.

## The app on the page

"Try it here" and every app screenshot come from the desktop app's own interface, built for the browser on the
site's photos. It needs `..\pickadee-desktop` beside this folder. Run both after a new app version:

```powershell
node tools/app-demo/build.mjs    # the app itself, into public/app
node tools/app-demo/shots.mjs    # its screenshots, into public/shots (needs the site on localhost:3000)
```

`tools/app-demo/README.md` has the details. The build stops if it finds a private string (a path, a machine name).

## Help pages

The help pages are plain Markdown, one question a page, in `help/`. `sections.json` there lists the sections and the
order of the pages. A page starts with a `title` (the question) and a `description`, and uses plain Markdown only: no
HTML, and none of `< > { }` outside code.

A picture is a paragraph of its own: `![what it shows](/shots/help-burst.webp)`, a file in `public/`. The site shows it,
and a click makes it large. The copies for AI agents (`public/docs` and the app's) leave it out. The help's screenshots
are the `help-` ones in `tools/app-demo/shots.mjs`.

`npm run docs` (`tools/docs/sync.mjs`; the build runs it too) copies them into `content/` and writes what follows from
them: the sidebar order, the help home page, a plain `.md` copy of each page under `public/docs`, and `public/llms.txt`,
which lists every page for AI agents. It stops on a missing page, a missing title, a missing picture or a link to
a page that does not exist. When `..\pickadee-desktop` is there, it also writes `src-tauri\src\help_pages.rs`, the copy the app's MCP server
answers from: commit that one in the app's repository. Edit a page in `help/`, never in `content/`.

[Nextra](https://nextra.site) draws the pages (sidebar, table of contents, search) in the site's colours. The
search index is written into `out/_pagefind` after the build, so search works in the built site only: serve `out/`
to try it, not `npm run dev`. `zod` is held at 4.1.12 in `package.json`: Nextra 4.6.1 fails with newer ones.

## Where things are

| Path | What it holds |
|---|---|
| `app/(site)/page.tsx` | The page and its text |
| `app/(site)/site.css` | All its styles; the colours are the app's own theme |
| `app/(docs)/` | The help pages' layout and the route that draws them |
| `help/` | The help pages: the ones to edit |
| `content/`, `public/docs`, `public/llms.txt` | Written by `tools/docs/sync.mjs`: do not edit |
| `app/fonts.ts` | The typefaces, shared by both layouts |
| `components/AppDemo.tsx` | "Try it here": the app in the page, or over the whole screen on a phone |
| `components/Shot.tsx` | A screenshot from `public/shots` |
| `components/EyeZoom.tsx` | The photo at 100% at the eye |
| `components/Interest.tsx` | "I want it on Windows / Mac", at the top and in the download section |
| `interest/` | The small Cloudflare service behind it: it counts the clicks and keeps the email addresses. `npm test` and `cf deploy` there, and `npm run results` prints the counts per day and the addresses |

## Contributing

Pull requests from outside the project are not accepted for now, but issues are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Copyright (C) 2026 [fabiouu](https://github.com/fabiouu)

The site's code and its help pages are free software under the [GNU Affero General Public License v3.0 only](LICENSE), as
Pickadee is. They come without any warranty.

**The photos and clips are not under that licence.** All rights are reserved on those in `public/photos` and
`public/clips`, and where they appear in `public/shots` and `app/opengraph-image.jpg`. Please don't reuse them.

The packages, fonts and data the site uses keep their own licences, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
