"""Develop raws into full-size 16-bit PNGs with the highlights kept, for photos whose
camera preview is blown (white birds in sun). Raws are only read, never changed.

    tools/.venv/Scripts/python tools/develop_raws.py <out folder> <raw> [<raw> ...] [--size 6192x4128]
    tools/.venv/Scripts/python tools/develop_raws.py --check <raw> [<raw> ...]

--check prints how much of each raw is clipped on the sensor itself: that part cannot be recovered.
The result goes through tools/build_photos.mjs like any other export (it writes no metadata).
"""
import argparse
import pathlib

import numpy as np
import rawpy

SRGB_KNEE = 0.5  # linear value where the shoulder starts rolling highlights off
CONTRAST = 0.2  # strength of the S curve in the mids
LIFT = 0.8


def shoulder(x: np.ndarray, knee: float) -> np.ndarray:
    """Identity below the knee, then a smooth roll-off that approaches 1 without clipping."""
    over = np.maximum(x - knee, 0.0)
    room = 1.0 - knee
    return np.where(x < knee, x, knee + room * (1.0 - np.exp(-over / room)))


def to_srgb(x: np.ndarray) -> np.ndarray:
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def develop(path: pathlib.Path, a: argparse.Namespace) -> np.ndarray:
    with rawpy.imread(str(path)) as raw:
        rgb = raw.postprocess(
            use_camera_wb=True,
            no_auto_bright=True,
            output_bps=16,
            gamma=(1, 1),
            highlight_mode=rawpy.HighlightMode.Blend,
            output_color=rawpy.ColorSpace.sRGB,
        )
    if a.size:
        # The camera's own framing: LibRaw keeps a few border pixels the camera leaves out.
        w, h = map(int, a.size.split("x"))
        top, left = (rgb.shape[0] - h) // 2, (rgb.shape[1] - w) // 2
        rgb = rgb[top : top + h, left : left + w]
    x = rgb.astype(np.float32) / 65535.0
    x *= 2.0 ** a.ev
    x = shoulder(x, a.knee)
    y = to_srgb(np.clip(x, 0.0, 1.0))
    # Lift the shadows and mids; 0 and 1 stay where they are.
    y = np.power(y, a.lift)
    # A gentle S so the result keeps some punch; it is zero at 0 and 1.
    y = y + a.contrast * y * (1 - y) * (2 * y - 1)
    return (np.clip(y, 0.0, 1.0) * 65535.0 + 0.5).astype(np.uint16)


def check(path: pathlib.Path) -> None:
    with rawpy.imread(str(path)) as raw:
        data = raw.raw_image_visible
        white = raw.white_level
        clipped = (data >= white - 4).mean() * 100
    print(f"{path.name}: {clipped:.2f}% of sensor sites at the white level ({white})")


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("paths", nargs="+")
    p.add_argument("--check", action="store_true")
    p.add_argument("--ev", type=float, default=0.5, help="exposure change before the roll-off, in stops")
    p.add_argument("--knee", type=float, default=SRGB_KNEE)
    p.add_argument("--lift", type=float, default=LIFT, help="power on the result: below 1 brightens shadows and mids")
    p.add_argument("--contrast", type=float, default=CONTRAST)
    p.add_argument("--size", help="WxH of the camera's own framing, e.g. 6192x4128")
    a = p.parse_args()
    if a.check:
        for f in a.paths:
            check(pathlib.Path(f))
        return
    out, raws = pathlib.Path(a.paths[0]), a.paths[1:]
    out.mkdir(parents=True, exist_ok=True)
    for f in map(pathlib.Path, raws):
        write_png(out / (f.stem.split("__")[-1] + ".png"), develop(f, a))
        print("developed", f.name)


def write_png(path: pathlib.Path, img: np.ndarray) -> None:
    import zlib, struct

    h, w, _ = img.shape
    rows = b"".join(b"\x00" + img[r].astype(">u2").tobytes() for r in range(h))

    def chunk(kind: bytes, body: bytes) -> bytes:
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body) & 0xFFFFFFFF)

    head = struct.pack(">IIBBBBB", w, h, 16, 2, 0, 0, 0)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", head) + chunk(b"IDAT", zlib.compress(rows, 3)) + chunk(b"IEND", b""))


if __name__ == "__main__":
    main()
