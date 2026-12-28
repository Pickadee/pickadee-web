# App demo

The desktop app's real interface, running in a browser on the website's own photos. It is built
from `pickadee-desktop/ui` (the app's Svelte source and its mock backend), not redrawn here.

## Commands

Run from `pickadee-web`. They need the `pickadee-desktop` folder beside this one, with its
`node_modules` installed (or set `PICKADEE_DESKTOP` to its path). Nothing is installed here.

| Command | What it does |
| --- | --- |
| `node tools/app-demo/build.mjs` | Builds the demo into `public/app/` (about 2 MB). |
| `node tools/app-demo/build.mjs --serve` | Dev server on `http://127.0.0.1:1447`, for trying a change. |
| `node tools/app-demo/shots.mjs` | Takes the site's screenshots into `public/shots/` in the default browser, headless. Needs the site on `localhost:3000`, or `--base <address of app/index.html>`. `--only cull,lifelist` takes some of them. |

`public/app/` and `public/shots/` are build output and belong with the site: the host that
deploys the site has no `pickadee-desktop`.

## Addresses

- `/app/index.html?screen=cull&event=1`: the first event, open on its cover (the page's top screenshot).
- `&event=2` to `&event=6` are the other events, in `picks.json`'s order; the site's iframe opens the fourth.
  Add `&grid` to open on the grid.
- `/app/index.html`: all events. `?screen=lifelist`: the life list. `?scenario=done-all`: a finished import.

The demo asks for photos at `../photos/<name>-<width>.webp` and its clips at `../clips/<event>.mp4`, so
`app/`, `photos/` and `clips/` must stay side by side.

## Where the photos and clips come from

`picks.json` names the photos and clips by their ids in the maker's own Pickadee catalog. They are grouped as
the app groups them: an event is one outing ("Morning at the lake"), with a made-up name that says no real
place, and it holds several scenes, one animal each (the mallard landing, the coots). Never name an event for
one animal: that is a scene, and the app names scenes itself, by their species. `from_catalog.py` reads the
catalog (never writes to it) and makes:

- `photo-exports/<scene>-<n>.jpg`, the full-size camera previews, for `tools/build_photos.mjs`;
- `public/clips/<scene>.mp4` and `.jpg`, a few seconds of each clip at 720p, with no sound and no metadata
  (an event shows its Videos button only when it has a clip);
- `shots.json`, the demo's data: for each photo the animal, its eye and its box as the engine found them, and
  Pickadee's own suggestion. The script copies the catalog to a temp folder, keeps only the picked photos in
  the copy, and asks the app for its suggestions (`pickadee.exe --mcp`, built in `pickadee-desktop/target/release`,
  or the program named in `PICKADEE_EXE`) with the built-in rules and no Keep cut-off. Nothing is decided in
  this folder.

The demo starts with a Keep cut-off of 60% (`KEEP_FROM` in `from_catalog.py`), as a new install of the app
does. The script asks the app a second time with that cut-off and prints any photo where the demo would show
something else.

The demo suggests no stars, as the app does. A visitor who turns on Stars by sharpness in Settings sees them.

```
python tools/app-demo/from_catalog.py photo-exports
node tools/build_photos.mjs photo-exports
```

Days and times of day are made up in `picks.json`; nothing of the catalog's paths, places or dates is written.
Leave out a frame the engine got wrong (an eye marked on a tail, an animal it did not find or did not name): the
demo shows the app at its real best, not its misses.

## On a phone

`phone.css` stacks the app's panels in a window up to 760 px wide: the photo, its burst, its details, with Keep and
Reject at the bottom. It belongs to the demo only; the app has no such layout. It hides what needs a mouse or a
keyboard, and the demo then starts with the animal and its eye marked. The site shows it over the whole screen, with
its own close button on the app's last window button. After a new app version, look at every screen at 390 px: Cull's
grid, photo and videos, the photo in full screen, Events and Settings.

## Screenshots

They are the app's window as it is, never cropped or redrawn: to show an animal larger, `shots.mjs` uses a
smaller window and zooms the photo with Ctrl+wheel, as a visitor would. The percentage beside a species is
the one Pickadee itself gives for that burst in the maker's library (`from_catalog.py` asks the app). A name
corrected by hand has none, and the app then shows the name alone.

## How it works

- `demo.ts` gives the app `shots.json`: the events, each photo's facts and suggestion, the pictures' addresses.
  An event's cover, and where Cull opens, is the photo whose id is the event's.
- `plugin.mjs` rewrites a few of the app's files as they load (mostly `ui/src/lib/mock.ts`) so
  the mock serves that data, and replaces the mock's private-looking strings. Those that name the
  maker's computer, cameras and places are in `private.mjs`, which Git ignores: it exists only on the
  maker's computer, and without it neither the build nor the dev server starts. Each replacement is
  an exact piece of text. When the app's code changes and a piece is no longer found, the build stops
  and names it: update that entry, in `private.mjs` if it isn't in `plugin.mjs`. It also stops when the app no
  longer has a class that `phone.css` names.
- `build.mjs` ends by searching the built files for this computer's user name, host name, folders, the
  strings `private.mjs` lists and the patterns in the app's own `data/private-words.txt` (when that
  file is there), and fails if it finds one.
- The eye crops are the photo itself placed by CSS, so there are no extra image files. "100% at
  the eye" shows the web photo's own pixels (2800 px at most), not a camera file's.

The site's type check skips this folder (`tsconfig.json`), because `demo.ts` uses the app's types.
