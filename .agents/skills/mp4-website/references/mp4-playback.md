# Seekable MP4 preparation and playback

## Media choices

Discover ffmpeg/ffprobe and run `ffmpeg -encoders`. If ffprobe is unavailable, inspect ffmpeg's input information and browser video metadata. Do not assume a path or install tools without task authorization.

For an eight-second section, useful starting sizes are 1280×720 desktop and 640×360 mobile. Preserve the original aspect ratio for other footage. At 24 fps, start with a six-frame keyframe interval (250ms). Longer intervals reduce bytes but increase random-seek decode work. Every-frame keyframes can greatly increase transfer size. Compare actual output rather than treating settings as guarantees.

Example with an available NVIDIA encoder and GPU:

```text
ffmpeg -i input.mp4 -an -vf "fps=24,scale=1280:-2" -c:v h264_nvenc -preset p5 -rc vbr -cq 30 -b:v 1600k -maxrate 2200k -bufsize 4400k -g 6 -bf 0 -pix_fmt yuv420p -movflags +faststart desktop.mp4
```

For a 640px mobile variant, start around 600k average/900k peak. These are trial budgets, not universal quality requirements. Compare terrain, fine lines, text and moving detail visually. If libx264 is installed, use its own CRF/preset options with a bitrate cap; do not pass NVENC options to it. Check QSV/AMF capabilities before choosing them. Verify the encoded duration, frame rate, dimensions, keyframe spacing and real byte count. Do not introduce a fixed duration/frame-count cap copied from another project.

## Latest-target seek pattern

This minimal controller reports decoded/seek-complete time, not proof of presentation. Connect it to the existing scroll mapping; the caller owns source selection, poster, error fallback and teardown. Install it before assigning src. It keeps normalized progress while metadata/data is unavailable, so a delayed download uses the latest scroll position.

```js
function createScrollSeeker(video, fps = 24, onSeekComplete = () => {}) {
  let progress = 0, busy = false, dead = false;
  function pump() {
    if (dead || busy || video.seeking || video.readyState < 2 ||
        !Number.isFinite(video.duration) || video.duration <= 0) return;
    const last = Math.max(0, Math.ceil(video.duration * fps) - 1);
    const target = Math.round(progress * last) / fps;
    if (Math.abs(video.currentTime - target) < .5 / fps) return;
    busy = true;
    video.currentTime = target;
  }
  function complete() {
    if (dead) return;
    busy = false;
    onSeekComplete(video.currentTime);
    pump();
  }
  function ready() { onSeekComplete(video.currentTime); pump(); }
  video.addEventListener('seeked', complete);
  video.addEventListener('loadeddata', ready);
  if (video.readyState >= 2) ready();
  return {
    setProgress(value) {
      if (dead || !Number.isFinite(value)) return;
      progress = Math.max(0, Math.min(1, value));
      pump();
    },
    destroy() {
      dead = true;
      video.removeEventListener('seeked', complete);
      video.removeEventListener('loadeddata', ready);
    }
  };
}
```

Set video muted, playsinline and paused. On error, restore the readable poster/static layout and dispose the controller; do not keep waiting for seeked. Use the last valid frame timestamp rather than duration itself. Avoid adding a tween that generates a backlog of obsolete seeks. Respect native touch scrolling and existing anchor handling.

For real presentation measurement, register requestVideoFrameCallback before setting src/loading and record metadata.mediaTime. Distinguish requested, seek-complete and composited frames. Do not make the seek queue depend on receiving a new callback for a paused frame already presented; that can deadlock startup. Cancel callbacks during cleanup. A timeout indicates failure or delayed media, not proof of successful rendering.

## Evidence matrix

| Run | Required observations |
|---|---|
| Buffered continuous scrolling | Forward/reverse frame progression, lag, longest freeze, rapid direction-change recovery |
| Cold direct visit | Poster visibility, time to video presentation, network stalls, eventual catch-up |
| Ordinary page journey | Buffering begins early enough without starving critical hero media |
| Reduced motion / no JS / video failure | Readable content, valid poster, links and keyboard access |
| Production package | Exactly one device video requested; no old sequence requests; correct MIME, byte ranges and cache behavior |

Use the same viewport, scroll trace and connection limits for before/after comparisons. Record whether media was already downloaded. Sample rendered/presented media throughout the gesture, not only after pausing at a target. Quantify cold-start limits even if buffered playback is excellent. A logo loader only covers waiting; it does not remove bandwidth or seek costs.
