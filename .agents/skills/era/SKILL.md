---
name: era
description: Build an Automation ERA-branded animated explainer video (1280x720 HTML canvas with synced sound, Tech Glow structure recolored to the brand kit). Always asks for the topic first, then a visual storyboard for approval before building. Use whenever the user types /era or asks for an Automation ERA explainer, animated video, motion graphic, or branded animation about any topic.
---

# /era: Automation ERA animated explainer

Builds a short animated explainer in the "Tech Glow Explainer" structure (Popular Explainer Looks), restyled to the Automation ERA brand kit, and closes on the animated A logo. The topic is never hardcoded: it is always asked at use time.

## What is bundled

| File | Use |
|---|---|
| `lib/harness.js` | The H helper library. Include unchanged in the output. |
| `lib/sound.js` | The SOUND kit. Include unchanged in the output. |
| `styles/tech-glow.js` | Reference animation. Study it and reuse its structure and helpers; recolor per the brand kit. Its topic ("How does AI learn?") is not reused. |
| `assets/automation-era-symbol-primary.svg` | The A logo, authoritative. Never alter its shape or colors. |
| `references/brand-kit.md` | Palette, finishing rules, imagery rules, logo animation. **Read before the storyboard.** |
| `scripts/split_logo.py` | Splits the logo SVG into one SVG per group so the A can assemble piece by piece. |

Read `references/brand-kit.md` and skim `styles/tech-glow.js` before drawing anything. Read `lib/harness.js` and `lib/sound.js` for their APIs; do not rewrite them from memory, and paste them into the output file exactly as they are.

## Phase 0: Ask for the topic (gate)

Ask before doing any other work. If the user already gave a topic in the same message as `/era`, confirm it in one line rather than asking again. Never invent a topic or reuse an example.

Ask, in one short message (AskUserQuestion if available, otherwise plain text):
1. **Topic / message** (required).
2. **Audience** (default: small and medium businesses, lead-driven and service businesses).
3. **Facts or numbers**: real figures from the user, or "illustrative". Invented statistics must never read as fact: label them "example" or "illustrative" on screen and list them under the storyboard.
4. **Length** (default 15-25 s, allowed 12-30 s) and an optional **closing line or call to action**.

Fix spelling and grammar in the user's topic wording before it goes on screen. Do not continue until the topic is answered.

## Phase 1: Storyboard (gate: wait for the user's OK)

Build ONE self-contained HTML page (publish as an artifact if possible) with a grid of panels, one per beat (about 6-10). Each panel is a canvas showing that beat's key frame, drawn with the H library and the reference's own drawing, texture and finishing functions (brand-recolored), so the panels already look like the finished piece. Still frames only: no animation, no sound.

Under each panel: beat number, start-end time, the exact on-screen text, how it gets there from the previous panel (continuous: which elements carry over and how they move or change; or a scene change: which transition and why the story wants one), and its key sounds.

Below the grid, list every fact, number and assumption (marking illustrative ones). Then stop and ask for approval or changes. Apply requested changes surgically: touch only the beats or elements named, and re-show the storyboard only if the change is large. Do not build the full animation before approval.

## Phase 2: Build (after approval)

One self-contained HTML file (publish as an artifact if possible), built exactly as storyboarded and reusing the storyboard's drawing code.

- 1280x720 canvas scaled to fit with letterboxing. Control bar: play/pause, scrub slider, current time, sound on/off toggle, loop on by default.
- `explainer(ctx, W, H_, t)` tells the topic. Put the length in a `DURATION` constant.
- `scoreSound(k)` schedules effects with the SOUND kit. In the player, on play call `stopSound = SOUND.live(scoreSound, currentT, { voiceover: false })`, and call `stopSound()` on pause, on seek and when sound is toggled off. (The reference calls its version `explainerSound`; name yours `scoreSound`.)
- Include H and SOUND unchanged; unwrap the reference's `{ ... }` block and `registerStyle` call, keep the helpers you use.
- Load fonts before the first draw (`await document.fonts.load` for each spec used): Inter and Space Grotesk.
  `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&family=Space+Grotesk:wght@400;700&display=block">`
- Expose `window.seek = (t) => { /* draw frame at time t */ }`, `window.DURATION`, `window.scoreSound` so it can later be rendered frame by frame to video.

**Determinism.** Every frame is a pure function of `t`. All randomness comes from `H.rng(seed)` / `H.makeNoise(seed)` inside the draw, never `Math.random`. Caching static textures across frames is fine. Preload and decode the logo image before the first draw.

**Legibility** (video, often on a phone). At 1280x720: headlines >= 44 px, every label or caption the story depends on >= 28 px (including small annotations and the corner header), key numbers >= 64 px. The reference uses smaller sizes in places, so enlarge them: fewer, bigger elements per beat, filling most of the screen. Keep frames well under 100 ms.

**Structure.** A real explainer, not a title card: a hook that gets out of the way within ~2 s; beats where something changes every 1-2 s; connectors that draw on to show cause and flow; labels that land on what they label; an emphasis move on the key moment; then the brand close: the A mark assembles, "AUTOMATION ERA" appears with the takeaway (and the user's call to action if given), held about 1 s.

**Flow between beats.** Decide beat by beat. When an idea builds on the last, stay continuous: elements move, grow, re-arrange or transform (a label becomes the next heading, a counter becomes a chart, the camera travels). Use a full scene change only for a real shift (new topic, time or place jump, before/after, reveal), done the reference's own way (camera push through a tile with speed streaks, or a pan). Avoid both a hard cut on every beat and one unbroken shot.

**Sound** (no voiceover, fuller mix).
- A sound starts on the exact frame its event appears, using the same time constants as the picture.
- Score things popping on, labels landing, connectors completing, transitions, wrong/right moments, the key number (the biggest hit), the logo assembly (metallic stamp plus resolving chord) and the takeaway.
- Counters tick at most ~12 times a second, slowing as they settle.
- A quiet pad/ambience bed (`k.music`, gain <= 0.6) clearly under the effects; no more than ~3 sounds at once; small silences so the big hits read. Clean motion-graphics palette (glass blips, soft whooshes, low thuds), not generic swooshes.

## Phase 3: Deliver

Show the HTML as an artifact if possible. Give one or two sentences on what was built and any assumptions that remain. If a shell is available (Claude Code), offer an MP4 render: load the file in headless Chrome (puppeteer), call `window.seek(i/30)` per frame, capture the canvas into ffmpeg, render audio with `SOUND.renderOffline(window.scoreSound, DURATION, 48000, { voiceover: false })` (interleaved stereo floats) and mux it in.
