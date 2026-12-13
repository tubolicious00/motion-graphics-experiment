# Automation ERA brand kit for /era explainers

Source: the user's brand brief. These rules override the reference's palette and finishing. The brief asks for a restrained, engineered, premium feel: no excessive glow, no heavy blur or bloom, no unnecessary gradients, and a palette that is cohesive rather than colorful.

## Colors

| Role | HEX |
|---|---|
| Hero accent, primary highlights, problem / "before" state | Crimson `#C91D2B` (hi `#CE303D`, light `#DC6B74`, deep `#9C1A26`) |
| Success, "after" state, checks | Mint `#56CDA8` |
| Key numbers, premium emphasis | Gold `#E8B36E` |
| Secondary lines, connectors, light pulses | Light blue `#A6D6EE` |
| Cards, tiles | Dark slate `#171E26` |
| Background | Near black `#0E1115` |
| Metallic neutrals (rails, borders) | Graphite `#232931`, `#3A4046`, `#474D53` |
| Text | White `#F2F4F7`, muted `#8A94A3` |

Map the reference's `C` object: cyan -> light blue, blue -> graphite-lit slate, violet / magenta / indigo -> crimson family, green -> mint, red -> crimson. Crimson is the visual focus of every frame; keep crimson plus one supporting accent dominant in any beat.

## Finishing (tamed)

- **Background**: near-black to dark-slate linear gradient. Replace the colored glow blobs with 2-3 very faint crimson/slate glows (alpha <= 0.10). Keep the perspective floor grid and drifting particles, recolored: slate-blue lines, a few white / light-blue / crimson specks, fewer particles.
- **Bloom**: keep `bloom()` but at about 0.3-0.35 amount, applied every frame at the same strength. Keep the vignette.
- **Cards**: flat dark-slate fill, thin 1.5 px crimson or graphite edge. No cyan-to-violet gradient borders, no big inner glows.
- **Tiles**: flat slate with a thin crimson stroke, white / light-blue line icons with crimson accents. Prefer chamfered (cut) corners over fully round ones to echo the faceted A.
- **Type**: Space Grotesk for headlines and numbers, Inter for labels. Headlines solid white with the key word in crimson; no rainbow gradients. Key numbers in flat gold (or a subtle two-stop gold). The wordmark is uppercase "AUTOMATION ERA" with wide letter-spacing, geometric sans.
- **Light pulses**: light blue by default; crimson for a problem state; mint when a step completes successfully.

## Browser compatibility

`bloom()` relies on `ctx.filter`. Check `'filter' in ctx` once; if unsupported (for example Safari), fall back to additive downscaled `drawImage` layers so the glow does not silently vanish. `roundRect` and `letterSpacing` also need guards or fallbacks (draw chamfered corners with plain paths, which also fits the brand).

## Imagery rules

- No robot heads, brain icons, circuit-board art, or stock interconnected-node clusters standing in for "AI". The reference's `brain`, `cat` and `dog` icons are not reused.
- Show the real subject of the topic with accurate, simple line icons in the reference's `ICONS` style. Add what the topic needs: envelope, calendar, clock, gear, bolt, invoice, coin, phone, chat, database, check, cross, chart, loop, and so on. Double-check that everything depicted is accurate for the topic.
- Workflow diagrams use labeled app/step tiles wired by connectors, not decorative networks.
- No slogans beyond the one takeaway line, and no copies of automotive or other existing logos.

## The A logo

`assets/automation-era-symbol-primary.svg` is the authoritative mark (flat vector, transparent background). It is the closing signature and may also appear small as a persistent corner badge (keep it >= 28 px tall equivalent).

- Embed it as an inline data URI / Blob image, preload and decode it (`await img.decode()`) before the first draw, and draw it with `drawImage`. Frames must stay pure functions of `t`, so never load it lazily.
- To animate the assembly, run `python scripts/split_logo.py assets/automation-era-symbol-primary.svg <outdir>` to get one SVG per group (`left-graphite-rail`, `right-graphite-rail`, `rising-red-blade`, `upper-right-red-blade`, `crossbar-and-left-foot`, `lower-right-red-foot`), each with the same `<defs>` and viewBox so they stack exactly. Slide or fade the pieces into place with eased motion, then stamp.
- The brief wants the crossbar to read as an LED pattern ("use the reference's LED pattern as the horizontal line for the letter A"). Draw it (or overlay it) as a row of small segmented bars that light in sequence, with a light pulse running along it. If the user supplies an LED reference image, follow it. Do not otherwise change the mark.
- Close with "AUTOMATION ERA" next to or under the assembled A, plus the takeaway, held about 1 s.
