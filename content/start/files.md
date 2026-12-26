---
title: Which photo and video files does Pickadee open?
description: Pickadee opens raw files from Sony, Nikon, Canon, Fujifilm, Olympus, OM System, Panasonic, Pentax and Samsung cameras, DNG, JPG and HEIF photos, and MP4 and MOV videos.
---

# Which photo and video files does Pickadee open?

From a camera card, Pickadee imports raw files, JPG and HEIF photos, and MP4 and MOV videos. A raw file holds the data from the camera's sensor before it is turned into a finished picture.

## Photos on a card

Pickadee looks in the card's `DCIM` folder.

| Kind | File endings |
| --- | --- |
| Raw | `.ARW`, `.NEF`, `.NRW`, `.CR2`, `.CR3`, `.RAF`, `.ORF`, `.RW2`, `.PEF`, `.SRW`, `.DNG` |
| JPG | `.JPG`, `.JPEG` |
| HEIF | `.HIF`, `.HEIC`, `.HEIF` |

A JPG or HEIF with the same name as a raw file, in the same folder, counts as one photo with it. The two are copied and moved together.

HEIF photos need an HEVC decoder in Windows. Pickadee does not include one, and without it those photos cannot be shown.

## Raw files by camera

| Camera | File ending |
| --- | --- |
| Sony | `.ARW` |
| Nikon | `.NEF`, `.NRW` |
| Canon | `.CR2`, `.CR3` |
| Fujifilm | `.RAF` |
| Olympus, OM System | `.ORF` |
| Panasonic | `.RW2` |
| Pentax | `.PEF` |
| Samsung | `.SRW` |
| Cameras, drones and phones that write DNG | `.DNG` |

When Pickadee can't decode a raw's sensor data yet, it shows the picture the camera stored inside the file, with a note naming the camera. The 1:1 view is then that picture and not the sensor's data. This is the case for Fujifilm cameras with an X-Trans sensor, for Canon's smaller raw sizes (mRAW, sRAW), and for Nikon raws saved with High efficiency compression.

## Videos on a card

Pickadee imports MP4 and MOV videos from `DCIM`. It also imports MP4 clips from the separate clip folder that some cameras use, along with their small preview copy and information file when the card has them.

Video import is on by default. You can turn off **Import videos** in **Settings**, under **Library**.

## Other files

A card import leaves other file types on the card. It does not copy them and it does not delete them.
