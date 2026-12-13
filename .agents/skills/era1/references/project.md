# ERA1 starter project

Copy the contents of `assets/starter/` into the requested project folder. All brand assets load from that copy. Keep the starter unmodified for future projects.

## Storyboard fields

| Field | Meaning |
| --- | --- |
| `topic` | Project subject. Used in the section label when the scene omits `section`. |
| `exportName` | File stem using letters, digits and hyphens. |
| `fps` | Defaults to 60. Also accepts 24, 25, 30 or 50. |
| `scenes` | Ordered array. Reorder, add, duplicate under a new ID, or remove entries. Total duration is the sum of the scene durations. |
| `cover` | Optional object with `scene` ID and `at` in local seconds. If omitted, use a frame 65% into the first scene. |
| `audio` | Optional project-relative audio path. Add a timed mix before final render, or use `null` for a silent export. |

Each scene takes a unique `id`, `layout`, `duration` in seconds, and `headline` as a list of one to three lines. Use durations that resolve to whole frames. Optional fields are `section`, `support`, `join`, and `anchor`. The `join` describes arrival into this scene. Use `mask` for a sliding reveal, `signal` to carry the crimson marker without a mask, or `cut` for a direct cut. An `anchor` of `[x,y]` gives the marker's position in the scene. Defaults place it near center.

| Layout | Scene-specific content |
| --- | --- |
| `inbox` | One to four `items` on floating notification cards. |
| `core` | Layered isometric mechanism with signal activation. `support` can name the change. |
| `flow` | One to five `items` on a vertical process rail. |
| `close` | One headline line, usually `AUTOMATION ERA`, with optional `support`, `cta`, and `url`. |

An item has `title` and optional `detail` and `icon`. Available icons include `mail`, `chat`, `check`, `up`, `clock`, `calendar`, `filter`, `pause`, `contact`, `arrow`, `search`, `stack`, and `bolt`. Use the bundled `storyboard.json` as the working example.

## Custom scenes

Export a function from `src/custom-scenes.cjs` under its layout key. It receives the scene object and local seconds. Read the scene's copy and data and use `src/draw.cjs` helpers for rendering. Match `src/layouts.cjs` for easing, masks and scale. The engine already paints the backdrop and handles scene changes. Use time from the function argument, so geometry and textures remain deterministic on any frame.

The design canvas is 540 × 960. Keep essential text and actions in approximately x=45–470 and y=90–785. Keep animation geometry and any bleed within the creative intent. Review shots at ~360 px wide. Use a 3.5–4 second closing scene for a roughly two-second CTA hold.

## Build and verify

Install Node.js 20+ and FFmpeg with libx264. Set `ERA_FFMPEG` to the executable path if FFmpeg is outside PATH. From the copied project, run:

```sh
npm ci
npm run check
npm run preview
npm run cover
npm run final
```

Review the 432 × 768 preview, sample each scene and boundary, and refine any unreadable or abrupt movement. The final is 1080 × 1920 H.264 MP4 at the storyboard's frame rate. If configured, audio is delivered in stereo AAC at 48 kHz and fitted to the picture duration. For scored work, note the cue times in the project and check the encoded mix. Validate the final with FFprobe and decode through the end with FFmpeg.
