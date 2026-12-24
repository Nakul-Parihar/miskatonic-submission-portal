# Miskatonic Portal  — Cursed Course Submission Portal

A satirical, unstable pixel-art course submission portal built in plain HTML, CSS, and JavaScript.

## Problem Statement

**Build a mock course submission portal where a student attaches work and submits it before a simulated countdown hits zero.**

> This is a fictional, intentionally hostile-but-completable UX demo. No real files are uploaded to any server, and all data stays in your browser.

---

## Highlights

- **Cursed pixel-art UI** with procedural `<canvas>` sprites (cracked skull crest, draining hourglass, cursor-tracking `PROCTOR_EYE.DRV`, gargoyle packet transfer, and distressed rubber stamps).
- **Escalating visual decay** (`MILD`, `CURSED`, and default `UNHINGED` mode) featuring CRT scanlines, screen tearing, jitter, color inversions, wandering pixel bugs, and dripping borders.
- **6.0 KG weight requirement** (`ASSIGNMENT MUST BE OF 6 KG`) with live manifest weight tracking alongside real drag-and-drop / file-picker uploads and quick-conjure mock files.
- **Runaway submit button & calculus gate**: When too much time remains, the submit button flees (`3` dodges in `CURSED`, `6` in `UNHINGED`), and submitting with `>= 45s` left (`>= 25s` in `UNHINGED`) opens `! EARLY_SUBMISSION_TRIAL.EXE` with a calculus problem to solve.
- **Hostile UX sabotages**: Slippery/expiring blood oath checkbox, input character glitches, file gremlins in `UNHINGED` mode, `-3s` / `-5s` time penalties, and `SYSTEM_WHISPER.DLL` interrupts.
- **Radiwala Notes Bidding**: Constant horizontal stock-market ticker (`RADIWALA NOTES BIDDING`) at the top where you can sell notes mid-countdown or after timeout (`SELL NOTES FOR TIME`) at fluctuating second rates.
- **Professor Eruption & Slap (`00:00.00`)**: If the countdown hits zero, the eye tears open, `PROFF IS ANGRY` appears, the pixelated Professor climbs out of the eye, enlarges her hand to slap the screen, triggers a 1-second blackout, and leaves a fading pixel handprint.

## Tech Stack

- **HTML5** — Single-page markup in `index.html`
- **CSS3** — Custom retro beveled pixel-art styling, CRT overlays, and animations in `styles.css`
- **Vanilla JavaScript** — State, countdown, sabotage, Radiwala market, and submission flow in `app.js`, with procedural pixel art (`assets/pixelArt.js`) and Web Audio SFX (`assets/audio.js`)
- Fonts loaded from Google Fonts: **Press Start 2P**, **Silkscreen**, and **VT323**.

## Getting Started

Serve the project directory with any static HTTP server:

```bash
python -m http.server 8765
```

Then open:

```text
http://127.0.0.1:8765
```

## Project Structure

```text
cursed-submission-portal/
├── index.html          # Page markup, modals, and portal layout
├── styles.css          # Cursed pixel-art theme, CRT overlays, and animations
├── app.js              # Countdown, upload, sabotage, Radiwala market, and submission logic
├── assets/
│   ├── pixelArt.js     # Procedural pixel-art canvas sprites, FX, and Professor eruption
│   └── audio.js        # Web Audio API retro SFX synthesizer
└── README.md
```
