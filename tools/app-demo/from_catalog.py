"""Makes the demo's photos, clips and data from the maker's own Pickadee catalog (picks.json names them).

    python tools/app-demo/from_catalog.py <exports folder> [--data-only]

It only reads: the app's settings, its catalog (opened read-only), the raws and the clips. It writes
  - <exports folder>/<name>.jpg   each photo's full-size camera preview, upright, with no metadata
                                  (tools/build_photos.mjs makes the web sizes from them);
  - public/clips/<scene>.mp4/.jpg a few seconds of each clip, 720p, with no sound and no metadata;
  - tools/app-demo/shots.json     what the demo shows of each photo: the animal, its eye and box as
                                  Pickadee's engine found them, and Pickadee's own suggestion.
The suggestions are not worked out here: they are asked of the app itself (`app_suggestions`), so the
demo suggests what a new install would. That needs the app's program, built in ..\pickadee-desktop
(target\release\pickadee.exe), or named in PICKADEE_EXE.
No path, place or date of the catalog goes into what it writes: the days are picks.json's.
PICKADEE_LIBRARY_HOST names another address for the library's server (a cable rather than Wi-Fi).
"""
import json
import os
import pathlib
import re
import sqlite3
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
WEB = HERE.parents[1]
sys.path.insert(0, str(HERE.parent))

# The demo's Keep cut-off, as its Settings show it: a frame under this percent of its burst's sharpest
# eye is suggested as a reject. A new install of the app starts with the same (config.rs, `Config::default`).
KEEP_FROM = 60
GAP = 20 * 60 * 1000  # no gap between two photos of a scene is shown longer than this
BREAK = 40 * 60 * 1000  # from one scene's last photo to the next scene's first, unless the scene has its own start


def settings():
    """The top of the app's settings file: its plain `key = "value"` lines."""
    out = {}
    for line in (pathlib.Path(os.environ["APPDATA"]) / "Pickadee" / "config.toml").read_text(encoding="utf-8").splitlines():
        if line.startswith("["):
            break
        m = re.match(r"""(\w+)\s*=\s*(?:'([^']*)'|"((?:[^"\\]|\\.)*)")\s*$""", line)
        if m:
            out[m[1]] = m[2] if m[2] is not None else json.loads(f'"{m[3]}"')
    return out


def reach(path: str) -> pathlib.Path:
    host = os.environ.get("PICKADEE_LIBRARY_HOST")
    parts = path.split("\\")
    if host and path.startswith("\\\\"):
        parts[2] = host
    return pathlib.Path("\\".join(parts))


def facts_of(db, photo):
    rows = db.execute("select engine, facts from engine_results where photo_id=? and status='done'", (photo,)).fetchall()
    if not rows:
        return {}
    # The newest record, with the animal's name from the newest one that has it (a later pass may leave it out).
    records = [json.loads(r[1]) for r in sorted(rows, key=lambda r: -int(r[0].split("-")[-1]))]
    return {**records[0], "species": next((r["species"] for r in records if r.get("species")), [])}


def app_suggestions(conf, ids, keep_from=0, whole_bursts=False):
    """What Pickadee itself suggests for these photos, by catalog id, when each burst holds only them.
    With `whole_bursts` the bursts keep all their frames, as in the maker's library: the species model
    looks at two frames of a burst, often not the picked ones, so a burst's name and how sure the app
    is of it are asked this way.

    Asked of the app's own program: `pickadee --mcp` answers with the code behind the Cull screen. It
    reads a throwaway copy of the catalog that holds only these photos, and a settings file that holds
    only the Keep cut-off, so the rules are the built-in ones. With 0 it is the suggestion before any
    cut-off, which shots.json stores: the demo applies its Keep cut-off itself, as the app does
    (mock.ts, `withLines`), so a visitor can move it. `keep_from` asks the app for the same, to check
    the two agree."""
    exe = pathlib.Path(os.environ.get("PICKADEE_EXE") or WEB.parent / "pickadee-desktop" / "target" / "release" / "pickadee.exe")
    if not exe.is_file():
        raise SystemExit(f"{exe} is not there: build the app (cargo build --release), or name its program in PICKADEE_EXE")
    with tempfile.TemporaryDirectory() as tmp:
        data, appdata = pathlib.Path(tmp, "data"), pathlib.Path(tmp, "appdata")
        data.mkdir()
        # Always written: with no settings file the app would start at its own cut-off.
        (appdata / "Pickadee").mkdir(parents=True)
        (appdata / "Pickadee" / "config.toml").write_text(f"[suggest]\nkeep_from = {keep_from}\n", encoding="utf-8")
        source = sqlite3.connect(f"file:{pathlib.Path(conf['data']).as_posix()}/catalog.sqlite?mode=ro", uri=True)
        copy = sqlite3.connect(data / "catalog.sqlite")
        source.backup(copy)
        source.close()
        mine = ",".join(map(str, ids))
        bursts = [r[0] for r in copy.execute(f"select distinct burst_id from photos where id in ({mine}) and burst_id is not null")] if whole_bursts else []
        keep = f"id in ({mine})" + (f" or coalesce(burst_id, -1) in ({','.join(map(str, bursts))})" if bursts else "")
        copy.execute(f"delete from photos where not ({keep})")
        copy.commit()
        # An event's photos come 500 at a time: one question per page.
        pages = [(e, at) for e, n in copy.execute("select event_id, count(*) from photos group by 1 order by 1") for at in range(0, n, 500)]
        copy.close()
        asks = [{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-03-26"}},
                {"jsonrpc": "2.0", "method": "notifications/initialized"}]
        asks += [{"jsonrpc": "2.0", "id": 10 + i, "method": "tools/call", "params": {"name": "list_photos", "arguments": {"event": e, "offset": at, "limit": 500}}}
                 for i, (e, at) in enumerate(pages)]
        run = subprocess.run([str(exe), "--mcp", "--data", str(data), "--library", conf["library"]], input="\n".join(map(json.dumps, asks)) + "\n",
                             capture_output=True, text=True, encoding="utf-8", env={**os.environ, "APPDATA": str(appdata)}, timeout=300)
    if run.returncode:
        raise SystemExit(f"{exe.name} --mcp stopped with {run.returncode}: {run.stderr.strip()[:400]}")
    out = {}
    for line in run.stdout.splitlines():
        reply = json.loads(line)
        if reply.get("id", 0) < 10:
            continue
        result = reply.get("result") or {}
        if "error" in reply or result.get("isError"):
            raise SystemExit(f"list_photos: {json.dumps(reply.get('error') or result)[:400]}")
        for photo in json.loads(result["content"][0]["text"])["photos"]:
            # With the burst's three most likely species, as the Cull screen has them for these photos.
            out[photo["id"]] = {**photo["suggestion"], "_guesses": photo.get("guesses") or []} if photo["suggestion"] else None
    missing = [i for i in ids if not out.get(i)]
    if missing:
        raise SystemExit(f"Pickadee has no suggestion for {len(missing)} of the photos (not analysed yet?): {missing[:10]}")
    return out


def against_burst(frames):
    """The numbers Cull's facts pane shows for one burst's frames, as suggest.rs works them out
    (`Assessment`): each sharpness against the burst's sharpest, and none of these for a single."""
    ratio = lambda a, b: round(a / b, 3) if a is not None and b else None
    many = len(frames) > 1
    best_eye = max((f["_eye"] for f in frames if f["_eye"]), default=None)
    best_subject = max((f["_subject"] for f in frames if f["_subject"]), default=None)
    for f in frames:
        f["eyeVsBest"] = ratio(f["_eye"], best_eye) if many else None
        f["subjectVsBest"] = ratio(f["_subject"], best_subject) if many else None
        f["eyeVsSubject"] = ratio(f["_eye"], f["_subject"])
        f["subjectVsBackground"] = ratio(f["_subject"], f["_background"])


def clock(day, ms):
    """`ms` after midnight, as the camera's local time."""
    s = ms // 1000
    return f"{day}T{s // 3600:02}:{s % 3600 // 60:02}:{s % 60:02}"


def main():
    exports = pathlib.Path(sys.argv[1])
    data_only = "--data-only" in sys.argv
    conf = settings()
    db = sqlite3.connect(f"file:{pathlib.Path(conf['data']).as_posix()}/catalog.sqlite?mode=ro", uri=True)
    names = json.loads((pathlib.Path(conf["models"]) / "species" / "names.json").read_text(encoding="utf-8"))["names"]
    names = {k.lower(): v for k, v in names.items()}
    picks = json.loads((HERE / "picks.json").read_text(encoding="utf-8"))
    picked = [p for event in picks["events"] for scene in event["scenes"] for p in scene["photos"]]
    suggested, lined, differ = app_suggestions(conf, picked), app_suggestions(conf, picked, KEEP_FROM), []
    named = app_suggestions(conf, picked, whole_bursts=True)

    species, shots, clips, events, bursts = {}, [], [], [], {}
    for e, event in enumerate(picks["events"], 1):
        events.append({"name": event["name"], "first": event["day"], "last": event["day"], "country": event["country"]})
        if event["cover"] not in [p for scene in event["scenes"] for p in scene["photos"]]:
            raise SystemExit(f"{event['name']}: its cover is not one of its photos")
        # Every photo of the event, scene after scene, with its scene and its made-up time of day (ms after midnight).
        rows, t = [], None
        for scene in event["scenes"]:
            found = db.execute(
                "select p.id, p.path, p.original_name, p.captured_ms, p.iso, p.exposure, p.f_number, p.focal_mm, p.orientation, p.burst_id, d.species "
                f"from photos p left join decisions d on d.photo_id = p.id where p.id in ({','.join(map(str, scene['photos']))}) order by p.captured_ms, p.id"
            ).fetchall()
            if len(found) != len(scene["photos"]):
                raise SystemExit(f"{scene['slug']}: {len(scene['photos'])} photos named, {len(found)} in the catalog")
            start = scene.get("start") or (None if t is not None else "07:40")
            t = (int(start[:2]) * 60 + int(start[3:])) * 60_000 if start else t + BREAK
            before = found[0][3]
            for row in found:
                t += min(row[3] - before, GAP)
                before = row[3]
                rows.append((scene, t, *row))
            scene["_end"] = t
        frames, n = [], 0
        for scene, t, pid, path, original, ms, iso, exposure, f_number, focal, orientation, burst, decided in rows:
            if orientation != 1:
                raise SystemExit(f"{pid}: a turned photo; its eye and box would need turning too")
            f = facts_of(db, pid)
            guesses = f.get("species") or []
            said = next((g for g in guesses if decided and g["name"].lower() == decided.lower()), None) or (guesses[0] if guesses else None)
            key = None
            if scene.get("species"):
                s = scene["species"]
                key = s["name"].lower()
                species[key] = [s["name"], s["scientific"], s["family"], s["order"], s["class"], s["fr"], s["zh"], s["pinyin"]]
            elif said and (decided or said.get("p", 0) >= 0.5):
                # In sentence case, as the app's own lists write names (none of these has a proper noun after its first word).
                label = decided or said["name"]
                label = label[0].upper() + label[1:].lower()
                key = label.lower()
                other = names.get(key) or names.get(said["scientific"].lower()) or {}
                species[key] = [label, said["scientific"], said["family"], said["order"], said["class"], other.get("fr") or "", other.get("zh") or "", other.get("pinyin") or ""]
            cover = pid == event["cover"]
            n += 0 if cover else 1
            frames.append({
                "id": e if cover else e * 100 + n,
                "name": f"{scene['slug']}-{scene['photos'].index(pid) + 1}",
                "event": e,
                "burst": bursts.setdefault(burst, 100 + len(bursts)),
                "at": clock(event["day"], t),
                "ms": t % 1000,
                "file": original,
                "species": key,
                **({"words": scene["words"]} if scene.get("words") else {}),
                # How sure the app says it is of this name: its figure for the burst, the same on every frame.
                # None when the name is not one of the burst's three, as with a name corrected by hand.
                "p": next((g["p"] for g in named[pid]["_guesses"] if g["name"].lower() == key), None),
                "eye": [round(v, 4) for v in f["eye"]] if f.get("eye") and f.get("eyes_seen") else None,
                "box": [round(v, 4) for v in f["subject"]["bbox"]] if f.get("subject") else None,
                "edges": f.get("edges") or [],
                "clipped": f.get("clipped_subject"),
                "_eye": f.get("lap_eye"), "_subject": f.get("lap_subject"), "_background": f.get("lap_background"),
                **{k: v for k, v in suggested[pid].items() if v is not None},
                "iso": iso, "exposure": exposure, "fNumber": f_number, "focal": round(focal or 0),
                "_path": path, "_seen": f"{decided or '-'} / " + ", ".join(f"{g['name']} {g['p']:.2f}" for g in named[pid]["_guesses"]),
            })
        for burst in {f["burst"] for f in frames}:
            against_burst([f for f in frames if f["burst"] == burst])
        # The demo's rule for its Keep cut-off (mock.ts, `withLines`) against what the app says with the same line.
        for f, pid in zip(frames, (r[2] for r in rows)):
            under = f["verdict"] != "reject" and f["eyeVsBest"] is not None and round(f["eyeVsBest"] * 100) < KEEP_FROM
            mine = "reject" if under else f["verdict"]
            if mine != lined[pid]["verdict"]:
                differ.append(f"{f['name']}: the demo says {mine}, the app {lined[pid]['verdict']} {lined[pid]['reasons']}")
        shots += frames

        for scene, c in [(s, c) for s in event["scenes"] for c in s.get("clips", [])]:
            vpath, proxy = db.execute("select path, proxy_path from videos where id=?", (c["video"],)).fetchone()
            clips.append({"id": len(clips) + 1, "event": e, "file": scene["slug"], "seconds": c["seconds"], "at": clock(event["day"], scene["_end"] + 60_000)})
            out = WEB / "public" / "clips"
            if not data_only and not (out / f"{scene['slug']}.mp4").exists():
                out.mkdir(parents=True, exist_ok=True)
                clean = ["-map_metadata", "-1", "-map_chapters", "-1", "-an", "-sn", "-dn"]
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(c["start"]), "-i", str(reach(proxy or vpath)), "-t", str(c["seconds"]),
                                "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,fps=25,format=yuv420p",
                                "-c:v", "libx264", "-crf", "27", "-preset", "slow", "-movflags", "+faststart", *clean, str(out / f"{scene['slug']}.mp4")], check=True)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out / f"{scene['slug']}.mp4"), "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "4",
                                "-map_metadata", "-1", str(out / f"{scene['slug']}.jpg")], check=True)
                print("clip", scene["slug"], c["seconds"], "s")

    if not data_only:
        from raw_previews import largest
        exports.mkdir(parents=True, exist_ok=True)
    for f in shots:
        to = exports / f"{f['name']}.jpg"
        if not data_only and not to.exists():
            largest(reach(f["_path"])).save(to, quality=92, subsampling=0)
        said = f["verdict"] + (" PICK" if f["pick"] else "") + (" " + "/".join(f["reasons"]) if f["reasons"] else "")
        print(f"{f['name']:13} {f['id']:5} {said:28} {f['stars']}* {(f['why'] or [''])[0][:44]:44} {f['_seen']}")
        for key in [k for k in f if k.startswith("_")]:
            del f[key]
    (HERE / "shots.json").write_text(json.dumps({"keepFrom": KEEP_FROM, "events": events, "species": species, "shots": shots, "clips": clips}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    count = lambda verdict: sum(f["verdict"] == verdict for f in shots)
    under = sum(lined[p]["verdict"] == "reject" for p in picked)
    print(f"With the Keep cut-off at {KEEP_FROM}%, the app suggests {under} rejects." + ("" if not differ else " The demo's rule differs on:\n  " + "\n  ".join(differ)))
    print(f"{len(events)} events, {len(shots)} photos ({count('keep')} keep, {count('unsure')} unsure, {count('reject')} reject), {len(species)} species, {len(clips)} clips")


main()
