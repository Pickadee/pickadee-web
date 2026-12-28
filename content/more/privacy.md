---
title: Does Pickadee send my photos anywhere?
description: No. Pickadee goes online only to update itself and to fetch facts about a species.
---

# Does Pickadee send my photos anywhere?

No. Pickadee never sends your photos or usage data. It analyses them on your computer.

## What goes over the internet

| When | Site | What is sent |
| --- | --- | --- |
| It looks for an update and downloads it | `github.com` and `release-assets.githubusercontent.com` | Nothing about you or your photos |
| It downloads its models, during setup or from Settings | `github.com` and `release-assets.githubusercontent.com` | Nothing about you or your photos |
| You open a species in the life list and its facts need fetching | `en.wikipedia.org` | The species' scientific name |
| Same moment, for its conservation status | `www.wikidata.org` | The identifier of that species' entry |

The life list is your record of photographed species. As with any web request, these sites see your internet address. Requests for species facts also say they come from Pickadee and give its version number.

Pickadee looks for updates shortly after it starts and every few hours. Species facts are kept on your computer and fetched again only after a while.

## Links you click

A Wikipedia link in Pickadee opens in your web browser, which then visits the site as usual.

## Reports and exports

Open **Settings**, then **Privacy**, to see what is sent. **Report** there gathers the delays and errors of the last 30 days, without names. You can read it, copy it or save it as a file. Pickadee does not send it.

Files you export or share are yours to send. If you [let an AI agent in](/docs/more/agents), the agent can send what it reads to its own provider: details of your events, photos and life list, and the photos on screen only if you allow that too. It can also send photos to a program on your computer.

If your library (the folder holding your photos) is on a network drive, Pickadee reads and writes your photos there.
