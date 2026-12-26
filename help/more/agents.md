---
title: How do I connect an AI agent to Pickadee?
description: Point an MCP client at pickadee.exe with the --mcp option and a copy of your catalog. Access is read-only.
---

# How do I connect an AI agent to Pickadee?

Pickadee has a built-in server for MCP (Model Context Protocol, a standard way for AI agents to use other programs). It lets an agent read your events, look at your photos and answer questions from these help pages. It is read-only.

**Privacy warning:** an agent whose model runs in the cloud sends everything it reads, photos included, to its model provider. Event and photo names can reveal places. Connect only photos you are willing to share.

## Set it up

1. Quit Pickadee with **Quit Pickadee** in its notification area menu. Closing the window leaves it running.
2. Make a new folder for the agent.
3. Copy `catalog.sqlite` into it from your data folder, shown in **Settings** under **Library**. Copy `thresholds.json` and `ranker.json` too if they are there.
4. Add this server to your MCP client, with your own folders:

```json
{
  "mcpServers": {
    "pickadee": {
      "command": "<Pickadee install folder>\\pickadee.exe",
      "args": ["--mcp", "--data", "<agent data folder>", "--library", "<library folder>"]
    }
  }
}
```

`--data` is the folder with the copy. Pickadee refuses its own data folder. `--library` is the full path of the folder holding your photos.

The copy does not follow later changes, so copy the catalog again to refresh it.

## The five tools

| Tool | What it does |
| --- | --- |
| `list_events` | Lists your events, newest first |
| `list_photos` | Lists an event's photos with your decisions, Pickadee's suggestions and species names |
| `render_photo` | Shows one photo, whole or close up on the eye |
| `search_docs` | Finds the help pages that answer a question about Pickadee |
| `read_doc` | Gives one help page in full |

The help pages are built into Pickadee, so the agent answers for the version you have installed.

The agent cannot decide, move or change your photos. The server makes no network request. Photos outside the library folder are not shown, and photos not yet analysed are marked as waiting.
