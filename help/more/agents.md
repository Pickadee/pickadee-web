---
title: How do I connect an AI agent to Pickadee?
description: Turn on AI agents in Settings, under Privacy, then give your MCP client the setup Pickadee copies.
---

# How do I connect an AI agent to Pickadee?

Pickadee has a built-in server for MCP (Model Context Protocol, a standard way for AI agents to use other programs). With it, an agent on your computer can use Pickadee's window: import a card, open an event, look up a species in your life list, cull, and send photos to another program. You watch it happen.

**Privacy warning:** an agent whose model runs in the cloud sends everything it reads to its model provider. Event and photo names can reveal places.

## Let an agent in

1. Open **Settings**, then **Privacy**, and turn on **AI agents**. It is off until you do.
2. Click **Copy setup** and paste it into your MCP client's server settings.
3. Ask your agent for something, such as "open my latest event" or "show me my kingfisher photos".

While an agent is connected, the title bar shows **Agent**. Its cross turns agents off at once.

The agent gets details only: your events, names, times, camera settings, your decisions, Pickadee's suggestions, and the species in your life list with where you saw them. To let it see pictures of the window, photos included, turn on **Show them the photos** as well.

What the agent keeps, rejects or rates is saved at once, and **Ctrl+Z** undoes it. Pickadee marks these decisions as an agent's, so they are never taken for your own taste. A species an agent named is not shown as confirmed in your life list.

It can send photos to any program in the **Export to** list, which marks them as kept. It cannot add a program to that list: do it once with **Choose a program…**. For cropped JPEGs and the eBird checklist, it opens the window and you choose the folder.

It cannot change your settings, move or delete your photos, remove an event, or change scenes. Only programs on your computer can connect.

## From the card to your editor

Put the card in and ask, for example: "import my card, then send the best photo of each burst to my photo editor". The agent:

1. Imports the card, and can name the event or add the photos to one you have.
2. Waits until every photo is copied and analysed.
3. Selects the best one, two or three frames of each burst, in Pickadee's own order. It skips frames with a problem, such as a soft eye, and bursts where you already kept a photo.
4. Sends them to the program, which marks them as kept. The other photos stay undecided, for you to look at.

**An import an agent starts never clears the card**, even if **Clear the card after import** is on. If you later import new photos from that card yourself with this setting on, Pickadee can clear the older ones too, after its usual checks.

Take it as a first pass: Pickadee's order can miss the photo you would have picked.

| Tool | What it does |
| --- | --- |
| `get_state` | Says what the window shows: your events, your life list, or the open event with its photo, burst and selection. Also how far an import and the analysis are |
| `list_commands` | Lists everything the agent can do |
| `run_command` | Does one of them in the window |
| `screenshot` | Gives a picture of the window, if you allow it |
| `search_docs`, `read_doc` | Find and read these help pages |

## Let it read a copy of your catalog

This other way is read-only and works while Pickadee is closed. The agent can list every event and see your photos, so connect only photos you are willing to share.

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

### Its five tools

| Tool | What it does |
| --- | --- |
| `list_events` | Lists your events, newest first |
| `list_photos` | Lists an event's photos with your decisions, Pickadee's suggestions and species names |
| `render_photo` | Shows one photo, whole or close up on the eye |
| `search_docs` | Finds the help pages that answer a question about Pickadee |
| `read_doc` | Gives one help page in full |

The help pages are built into Pickadee, so the agent answers for the version you have installed.

On a copy, the agent cannot decide, move or change your photos. The server makes no network request. Photos outside the library folder are not shown, and photos not yet analysed are marked as waiting.
