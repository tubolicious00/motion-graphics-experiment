# Canvas, narration and delivery

Create the storyboard and full piece in a per-video output folder. Copy the required assets there or embed them in the HTML so the result opens independently of this skill. Keep font license notices with distributed fonts. Every image in a new composition should originate from the drawing code or the bundled original company logo. Use the same frame function for the storyboard and export.

## Visual timeline

- Load the local fonts and await the SVG image's decode before drawing. Include `lib/harness.js`, `lib/survey.js` and `lib/sound.js` from this skill. For the harness renderer, explicitly set `H.W = 1080; H.H = 1920` before calling `H.render`. Otherwise it assumes a landscape frame.
- Base every frame on time in seconds. The same time, including a backward seek, should always draw the same frame. Use seeded helpers for contour variations. Expose `window.seek(t)`, `window.DURATION` and `window.scoreSound`. Keep playback controls outside the captured canvas.
- Show at least the action, the outcome and the end card in the storyboard. In the full piece, synchronize the visible event with the spoken word that names it. Do a silent pass at phone size. Use one or two lines per caption. An open caption carries the spoken wording, including when there is also a shorter headline.

## Voice and captions

Target roughly 55–65 spoken words for 30 seconds as a starting point. Time the actual performance. Use a clearly licensed English voice or an approved recording. Ask for pronunciation of a name when uncertain. For recorded narration, align captions to the recording. For an offline Windows voice, the bundled `scripts/narrate.py` generates a real mono WAV and a matching SRT from the same utterances, using an installed English speech voice.

Example cue input for **one beat** (seconds from the start of the video):

```json
[{"start": 0.4, "text": "Where does your property line run?"}]
```

From the skill directory, run `python scripts/narrate.py cues.json output --duration 30`. Optionally supply `--voice "Microsoft Zira Desktop"` if that voice is installed. Use one phrase per caption. The helper reports an overrun if a phrase runs into the next one. Shorten or re-time the line. Check proper names by ear. Load the generated caption intervals into the canvas drawing function and include the same SRT alongside the final MP4.

## Mix and render

Create a light rhythmic instrumental bed with `k.music('pulse', 0, DURATION, { bpm: 102, gain: 0.25 })` as a starting point. For spot effects, try `k.play('tick', lockTime, { gain: 0.2 })` when a sight fixes on a point, or a soft stamp when a plan settles. Use sparingly. Keep the voice comfortably in front on a phone speaker. The bundled sound kit suppresses its music in voiceover mode. Render the **instrumental and effects stem** with `SOUND.renderOffline(scoreSound, DURATION, 48000, { voiceover: false })`, then mix the real narration as a separate track. Its result contains interleaved stereo Float32 samples at `.inter`. Export the mixed track for both preview and MP4 so they match.

Use one preview clock. A local mixed audio element works as the master: draw from `audio.currentTime` during playback, and update the audio position and canvas together on seeks. Include play/pause, mute, scrub, and a replay action.

For export, open the local composition in a browser, wait for fonts, media and the first rendered frame, then call `window.seek(i / 30)` before capturing each canvas frame. For the default, capture frames 0–899. Encode portrait H.264, yuv420p, with stereo AAC and fast-start. Burn captions once via the canvas or encoder. Verify 1080 × 1920, 30 fps, approximately 30 seconds, and a real audio stream. Listen across a transition and inspect the file with captions both spoken and silent. If the source uses outside assets approved for a specific video, include the necessary credits with the editable package.
