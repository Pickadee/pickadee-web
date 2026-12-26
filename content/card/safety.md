---
title: Is it safe to let Pickadee clear my card?
description: Pickadee removes a file from the card only after reading it and its library copy in full and finding them identical.
---

# Is it safe to let Pickadee clear my card?

Pickadee removes a file from your card only after checking that your library holds an identical copy. After that, the library copy may be your only one, so keep a backup of your library.

## Checks during the copy

Each copied file is read back from the disk and compared with what was read from the card. A copy that does not match is tried once more.

## Checks before removing

Clearing starts only after an import that finished without being stopped. For each file, Pickadee reads the card file and the library copy in full again. It removes the card file only when:

- the two are identical
- they match the check recorded at import, where there is one
- the copy is inside your library, on a different drive from the card

A raw file and its matching JPG or HEIF go together or both stay. The same applies to a video and its preview and information files. A video's small thumbnail is removed with it, without being copied to the library.

## What stays on the card

- files that failed to copy, differ or are missing from the library
- files you protected in the camera
- file types Pickadee does not import
- the camera's own database

Pickadee never formats the card. It clears only removable drives.

## If something goes wrong

If you pull the card out or press **Stop**, clearing ends and the remaining files stay. Pickadee lists the files it kept and why. Each removed file is written to a log, and if the log cannot be written, clearing stops.

A later import from the same card that brings in new files checks the older ones again. A card with nothing new on it cannot be imported, so Pickadee does not clear it.

Related: [Can I import without clearing the card?](/docs/card/keep-card)
