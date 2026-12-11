# Footprint Vlog

**An AI travel-vlog concept: turn a trip's photos and clips into a route-based story, with every edit explained**

[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-2EA043?logo=github)](https://xi2618zh-s.github.io/footprint-vlog-demo/)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No build step](https://img.shields.io/badge/build-none-lightgrey)
![Product prototype](https://img.shields.io/badge/type-product%20prototype-8250DF)

English | [简体中文](README.zh-CN.md)

**[▶ Open the live demo](https://xi2618zh-s.github.io/footprint-vlog-demo/)** · no login · interface in Chinese

After a trip, most people have hundreds of photos and clips and never edit them. This clickable prototype designs an AI feature that uses the capture time and location already stored in the media to build a stop-by-stop storyline, cut a vertical vlog in one of four narrative modes, and explain every choice so the user stays in control.

<p align="center">
  <img src="docs/assets/demo-flow.gif" width="300" alt="Walkthrough: home, scope, AI sorting, storyline, style, generation, preview, export">
  &nbsp;&nbsp;
  <img src="docs/assets/00-overview.png" width="520" alt="Storyline screen with the presenter panel">
</p>

## Highlights

- Route-based storyline: footage is grouped into stops by capture time and location. Camera clips without GPS are placed on the route by timestamp.
- Explainable picks: every shot says why it was chosen. For video, it also shows which seconds were cut from the original clip and why. Any pick can be swapped in one step.
- Four narrative modes on the same footage: route log, mood film, beat edit and topic story. Switching mode rebuilds both the storyline and the preview.
- Edit rationale in the player: each cut carries its reason. Shots within a stop get hard cuts, matching motion gets a whip pan, a change of place gets a move on the map, and the music ducks under original sound.
- Grounded text: feelings appear only in the user's own words. Factual captions carry a source and must be confirmed. There is no AI voice-over and no generated imagery.
- Failure paths as real flows: no trip detected, photos without location, a wrong camera clock, too little footage, interrupted generation and low storage.

> "Photos" are SVG illustrations and all AI results are pre-scripted mock data; no real model is called. This is an unofficial concept piece, shown inside a mock-up of the 小影 video app for context only.

| Storyline grouped by stop | Why this clip was chosen |
|:---:|:---:|
| <img src="docs/assets/02-story-route.png" width="260" alt="Storyline grouped by stop"> | <img src="docs/assets/03-why-clip.png" width="260" alt="Why this clip was chosen"> |
| **Mood film mode** | **Preview with edit rationale** |
| <img src="docs/assets/04-story-mood.png" width="260" alt="Mood film mode"> | <img src="docs/assets/08-preview-move.png" width="260" alt="Preview with edit rationale"> |

## Narrative Modes

| Mode | Structure | Text layer | User input |
|---|---|---|---|
| Route log (default) | Stop by stop, in time order | Place names and dates | None |
| Mood film | Four acts, shots picked by mood | The user's own sentence; AI only describes the image | One honest sentence |
| Beat edit | Cut to the beat and to motion intensity | Almost none | None |
| Topic story | One point per section, footage as evidence | Explanatory captions with sources | Confirm the facts |

## User Flow

```mermaid
flowchart LR
    A["Home: trip card"] --> B["Confirm scope"]
    B --> C["AI sorts footage"]
    C --> D["Storyline + mode"]
    D --> E["Length and style"]
    E --> F["Generate"]
    F --> G["Preview and adjust"]
    G --> H["Export and share"]
```

The storyline is the core screen: users adjust the story, not a timeline. Each stop can lean towards people or scenery on its own, and anything that needs frame-level control goes to the full editor.

## Demo Scenarios

On desktop, the presenter panel next to the phone switches scenarios, jumps to any step and shows design notes for the current screen. A scenario can also be opened directly by adding its hash to the demo URL:

| Group | Scenario | Hash |
|---|---|---|
| | Normal flow | (none) |
| Footage issues | No trip detected | `#notrip` |
| | Photos without location | `#nogps` |
| | Camera clock is off | `#clock` |
| | Too little footage | `#few` |
| Runtime issues | Generation fails | `#fail` |
| | Low storage | `#storage` |

## Quick Start

The demo is a static page with no dependencies and no build step.

```bash
git clone https://github.com/xi2618zh-s/footprint-vlog-demo.git
cd footprint-vlog-demo
python -m http.server 8765 --bind 127.0.0.1
```

Open <http://127.0.0.1:8765>.

## Repository Structure

```text
index.html        phone frame and presenter panel
css/style.css     styles
js/scenes.js      SVG illustrations and route maps
js/data.js        mock trip data, narrative modes and music
js/app.js         screens, interactions and the preview player
docs/assets/      screenshots and the walkthrough GIF used in this README
```

No external CDN, fonts or images are loaded, so the page also opens on networks in mainland China.
