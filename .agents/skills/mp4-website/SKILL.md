---
name: mp4-website
description: Use when building or optimizing reversible scroll-controlled MP4 website sections, replacing stuttering canvas image sequences, or when the user requests /mp4 website. Applies to paused-video seeking with GSAP/ScrollTrigger, not ordinary autoplay backgrounds or offline video editing.
---

# MP4 Website

Use one paused, seekable MP4 per device layout. Scroll controls playback time in both directions; the browser handles buffering and decoding. This is the MP4 alternative to extracting hundreds of WebP images into a canvas.

The display name is **MP4 Website**. The canonical skill identifier is `mp4-website`; recognize the user's phrase `/mp4 website` as an invocation when supplied in conversation. This file does not register an app-wide slash-command alias.

## Scope

Inspect the existing player, source media, scroll bounds, dependencies and deployment before editing. Preserve the user's layout, hero, content, duration and direction behavior. Apply changes only to requested sections. Reuse existing GSAP/ScrollTrigger and smooth-scroll instances; this technique also works with native scrolling. It does not require a redesign, loading screen, marquee, counters, or additional libraries.

## Workflow

1. Measure the current failure during continuous forward/reverse scrolling, including a cold connection. Separate missing downloads, seek latency, decode/render work and layout refreshes.
2. Read [references/mp4-playback.md](references/mp4-playback.md) before preparing media or implementing the controller. Inspect available encoders instead of assuming libx264, GPU support, executable paths or installed packages.
3. Encode desktop/mobile H.264 MP4s with `yuv420p`, no audio, faststart, no B-frames and short keyframe intervals. Default to 24 fps when unspecified; preserve explicit user choices and source duration. Measure output size and quality. All-intra or unconstrained quality encoding can be larger than the image sequence.
4. Keep a dimension-reserved poster. Select one source before setting src. Start buffering at an earlier reading section after critical opening media has priority. Direct links must also initiate loading. Preload is a hint, not a readiness guarantee.
5. Map existing scroll progress to valid video timestamps. Keep one seek in flight and replace intermediate pending targets with the latest target. Use the same path for reverse scrolling. Keep captions/progress synchronized to completed seeks; distinguish this from verified video presentation.
6. Preserve static content for reduced motion, missing APIs, failed media and no JavaScript. Clean up observers, event listeners, scroll triggers, pending frame callbacks and media on teardown or breakpoint changes.
7. Package only active video variants and required static assets. Preserve originals outside the publish package. Verify MIME types and byte-range responses. Use immutable caching only with content-versioned URLs.

## Completion evidence

Test continuous forward, reverse and rapid direction changes. Report buffered playback separately from cold direct visits under the same network limits. Capture first visible frame, presentation lag, freeze duration, bytes, source selection and fallback behavior. Use requestVideoFrameCallback where supported for composition timing; seeked/currentTime alone do not prove visible smoothness. If unavailable, label timing as a proxy and visually inspect.

Validate physical phones when available; label browser emulation accurately. A successful settled jump or 24 fps encode does not prove smooth continuous playback. Report remaining cold-start delays and do not promise universal performance. Follow the project's existing checkpoint instructions; creating or using this skill does not authorize deployment.
