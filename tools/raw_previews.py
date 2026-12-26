"""Read the JPEG previews embedded in TIFF-based raws (ARW, NEF) without decoding the raw.

    python tools/raw_previews.py sheet  <samples folder> <out folder>
    python tools/raw_previews.py export <samples folder> <out folder> <name> [<name> ...]

`sheet` writes contact sheets to pick from. `export` writes the largest preview of each named file,
turned upright and with no metadata at all (no location, camera, serial or time). Raws are only read.
"""
import io
import pathlib
import struct
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageDraw

TURN = {3: Image.ROTATE_180, 6: Image.ROTATE_270, 8: Image.ROTATE_90}
SIZES = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8, 13: 4}


def previews(path):
    """(orientation, [(offset, length)]) of every JPEG the file's directories point at."""
    found, orientation, seen = [], 1, set()
    with open(path, "rb") as f:
        head = f.read(8)
        e = "<" if head[:2] == b"II" else ">"
        todo = [struct.unpack(e + "I", head[4:])[0]]
        while todo:
            at = todo.pop(0)
            if not at or at in seen:
                continue
            seen.add(at)
            f.seek(at)
            count = struct.unpack(e + "H", f.read(2))[0]
            rows = f.read(count * 12 + 4)
            tags = {}
            for i in range(count):
                tag, kind, n = struct.unpack(e + "HHI", rows[i * 12:i * 12 + 8])
                raw = rows[i * 12 + 8:i * 12 + 12]
                size = SIZES.get(kind, 1) * n
                if tag in (0x111, 0x117, 0x103, 0x112, 0x14A, 0x201, 0x202) and kind in (3, 4, 13) and n < 64:
                    if size > 4:
                        f.seek(struct.unpack(e + "I", raw)[0])
                        raw = f.read(size)
                    code = "H" if kind == 3 else "I"
                    tags[tag] = struct.unpack(e + code * n, raw[:struct.calcsize(code) * n])
            if 0x112 in tags and len(seen) == 1:
                orientation = tags[0x112][0]
            if 0x201 in tags and 0x202 in tags:
                found.append((tags[0x201][0], tags[0x202][0]))
            todo += tags.get(0x14A, ())
            todo.append(struct.unpack(e + "I", rows[-4:])[0])
    return orientation, found


def largest(path, limit=None):
    orientation, found = previews(path)
    best = None
    with open(path, "rb") as f:
        for at, length in sorted(found, key=lambda p: -p[1]):
            if limit and length > limit and len(found) > 1 and best is None and (at, length) != min(found, key=lambda p: p[1]):
                smaller = [p for p in found if p[1] <= limit and p[1] > 100_000]
                if smaller:
                    continue
            f.seek(at)
            try:
                im = Image.open(io.BytesIO(f.read(length)))
                im.load()
            except Exception:
                continue
            best = im
            break
    if best is None:
        raise ValueError(f"no preview in {path.name}")
    if orientation in TURN:
        best = best.transpose(TURN[orientation])
    return best.convert("RGB")


def thumb(path):
    try:
        im = largest(path, limit=3_000_000)
        full = im.size
        im.thumbnail((300, 220))
        return path, full, im
    except Exception as error:
        return path, (0, 0), str(error)


def main():
    mode, source, out = sys.argv[1], pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
    out.mkdir(parents=True, exist_ok=True)
    if mode == "export":
        for name in sys.argv[4:]:
            im = largest(source / name)
            to = out / (pathlib.Path(name).stem.split("__")[-1] + ".jpg")
            im.save(to, quality=95, subsampling=0)
            print(to.name, im.size)
        return
    files = sorted((p for p in source.iterdir() if p.suffix.lower() in (".arw", ".nef")),
                   key=lambda p: p.stem.split("__")[-1])
    with ThreadPoolExecutor(6) as pool:
        thumbs = list(pool.map(thumb, files))
    per, cols, w, h = 42, 6, 306, 246
    for page in range(0, len(thumbs), per):
        part = thumbs[page:page + per]
        sheet = Image.new("RGB", (cols * w, -(-len(part) // cols) * h), "#111")
        draw = ImageDraw.Draw(sheet)
        for i, (path, full, im) in enumerate(part):
            x, y = i % cols * w, i // cols * h
            if isinstance(im, str):
                draw.text((x + 4, y + 90), im[:48], fill="red")
            else:
                sheet.paste(im, (x + 3, y + 2))
            bits = path.stem.split("__")
            draw.text((x + 4, y + 226), f"{bits[-1][:26]} {bits[0]} {full[0]}x{full[1]}", fill="white")
        to = out / f"sheet-{page // per + 1}.jpg"
        sheet.save(to, quality=82)
        print(to)


if __name__ == "__main__":
    main()
