"""Copy the raws of the site's photos onto a pretend camera card for a developer run of the
desktop app, under camera-style names so no sample label (best__, reject__...) shows in its screens.
The samples are only read.

    python tools/make_demo_card.py <samples folder> <card folder>

Then run the app with PICKADEE_DEV_CARD=<card folder> (pickadee-desktop/AGENTS.md, "Run the app").
"""
import pathlib
import shutil
import sys

# The raws behind tools/build_photos.mjs, by the name each has in the samples.
SITE = [
    "DSC03977", "DSC03978", "DSC03979", "DSC03980", "DSC03981", "DSC03982", "DSC03983",
    "DSC04815", "DSC09915", "missed_focus3", "cropped_out_subject", "DSC05975", "no_eyes",
    "DSC09827", "subject_outofframe7", "DSC01636", "DSC00011", "DSC03539", "DSC01498",
    "DSC03062", "1787148919714",
]


def main() -> None:
    samples, card = map(pathlib.Path, sys.argv[1:3])
    dcim = card / "DCIM" / "100MSDCF"
    dcim.mkdir(parents=True, exist_ok=True)
    by_name = {f.stem.split("__")[-1]: f for f in samples.iterdir() if f.suffix.upper() in (".ARW", ".NEF")}
    spare = 5101
    for name in SITE:
        src = by_name[name]
        if name.startswith("DSC0"):
            dst = name
        else:
            dst, spare = f"DSC0{spare}", spare + 1
        shutil.copy2(src, dcim / f"{dst}{src.suffix.upper()}")
        print(f"{src.name} -> {dst}{src.suffix.upper()}")


if __name__ == "__main__":
    main()
