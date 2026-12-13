---
name: era3
description: Produce, edit, or storyboard Automation ERA motion graphics with the Apollo V2 Remotion style, kinetic typography, vector product scenes, and original frame-linked sound. Use for ERA3 or $era3 requests. Requires a user-supplied topic, script, scene breakdown, durations, and timing before production.
---

# ERA3

Use the bundled Apollo V2 Remotion workflow for oversized kinetic type, independently animated vector product illustrations, crimson, near-black and pale stages, and frame-linked sound.

## Required brief

Before writing a storyboard, editing, or rendering, check the user's prompt, its explicitly designated brief attachments, and any answers the user provides for this request. Require all five inputs:

| Input | What the user supplies |
| --- | --- |
| Topic | The product, workflow, or story the video covers |
| Script | The on-screen copy and any narration, or an explicit silent or text-free direction where applicable |
| Scenes | The ordered beats and what each shows |
| Durations | The intended runtime and the length of each scene |
| Timing | The position of each scene on the timeline, plus any specifically timed lines, actions, or cues the user wants locked |

Start and end times or frame ranges supply both timing and scene duration when the values are unambiguous. Contiguous ranges from zero also supply total runtime through the final end boundary. A beat sheet can supply multiple inputs in one table. Accept prose, seconds, timecodes, or frames when the time base is clear.

If any required input is missing, vague, or contradictory, ask one concise follow-up covering only those gaps. Preserve answers already supplied. Wait for the user's answer before producing the requested work. Ask for a corrected set if scene ranges and durations disagree. Sample films and style defaults supply visual recipes only. Keep this brief check ahead of any reference or starter guidance about creative choices, example runtimes, or retiming.

## Production

1. Preserve supplied script, scene order, durations and locked cues. Document illustrative product data and ground real project claims in supplied or first-party evidence.
2. Use the [style and timing reference](references/style-and-timing.md) for type, product composition, and bridges. For unspecified format, use 1920×1080 at 30 fps. Reflow layouts for 9:16. Use the bundled brand assets and default to original 128 BPM music when the prompt delegates music.
3. Create an editable project with `node <skill-directory>/scripts/init-project.mjs <new-project-directory>`, or work in the existing video project for a revision. Follow [plans, sound, and rendering](references/plan-and-render.md) to validate the timeline and deliver the requested scope. For a storyboard request, deliver the storyboard. For full production, verify the MP4 and follow the current workspace's output instructions.
