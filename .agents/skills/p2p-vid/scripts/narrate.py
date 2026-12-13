"""Local English narration and timed captions from a JSON list of {start, text}."""
import argparse
import json
import math
import os
from pathlib import Path
import subprocess
import tempfile
import wave

# The script and arguments travel separately. User text is read as data.
SPEAK = r"""
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $voices = @($synth.GetInstalledVoices() | Where-Object {
    $_.Enabled -and $_.VoiceInfo.Culture.TwoLetterISOLanguageName -eq 'en'
  } | ForEach-Object { $_.VoiceInfo.Name })
  if (!$voices.Count) { throw 'Install an English speech voice in Windows settings.' }
  $voice = $env:P2P_VOICE
  if (!$voice) { $voice = $voices[0] }
  if ($voices -notcontains $voice) { throw "Choose an installed English voice from $voices" }
  $synth.SelectVoice($voice)
  $lines = Get-Content -Raw -Encoding UTF8 -LiteralPath $env:P2P_LINES | ConvertFrom-Json
  $format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo -ArgumentList 24000, Sixteen, Mono
  for ($i = 0; $i -lt $lines.Count; $i++) {
    $synth.SetOutputToWaveFile((Join-Path $env:P2P_TEMP "$i.wav"), $format)
    $synth.Speak([string]$lines[$i].text)
    $synth.SetOutputToNull()
  }
} finally { $synth.Dispose() }
"""


def stamp(frame):
    ms = round(frame * 1000 / 24000)
    seconds, ms = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02}:{minutes:02}:{seconds:02},{ms:03}"


def render(cues, duration, folder, voice):
    rate = 24000
    if not math.isfinite(duration) or duration <= 0 or not isinstance(cues, list) or not cues:
        raise ValueError("Supply a positive duration and at least one cue")
    starts = [round(float(c["start"]) * rate) for c in cues] + [round(duration * rate)]
    if starts[0] < 0 or any(b <= a for a, b in zip(starts, starts[1:])):
        raise ValueError("Cue starts must increase within the requested duration")
    if any(not isinstance(c["text"], str) or not c["text"].strip() for c in cues):
        raise ValueError("Each cue needs spoken text")
    with tempfile.TemporaryDirectory() as temp:
        work = Path(temp)
        lines = work / "lines.json"
        lines.write_text(json.dumps(cues, ensure_ascii=False), encoding="utf-8")
        subprocess.run(["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", SPEAK], check=True,
                       env={**os.environ, "P2P_VOICE": voice, "P2P_LINES": str(lines), "P2P_TEMP": temp})
        track = bytearray(starts[-1] * 2)
        subs = []
        for i, cue in enumerate(cues):
            with wave.open(str(work / f"{i}.wav"), "rb") as source:
                if (source.getnchannels(), source.getsampwidth(), source.getframerate()) != (1, 2, rate):
                    raise ValueError("Unexpected speech format")
                end = starts[i] + source.getnframes()
                if end > starts[i + 1]:
                    raise ValueError(f"Cue {i+1} needs {(end-starts[i+1])/rate:.2f}s more. Shorten it or move its boundary.")
                track[starts[i]*2:end*2] = source.readframes(source.getnframes())
            subs.append(f"{i+1}\n{stamp(starts[i])} --> {stamp(end)}\n{cue['text'].strip()}\n")
        folder.mkdir(parents=True, exist_ok=True)
        with wave.open(str(folder / "narration.wav"), "wb") as output:
            output.setparams((1, 2, rate, 0, "NONE", "not compressed"))
            output.writeframes(track)
        (folder / "captions.srt").write_text("\n".join(subs), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cues", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--duration", type=float, default=30)
    parser.add_argument("--voice", default="")
    args = parser.parse_args()
    render(json.loads(args.cues.read_text(encoding="utf-8-sig")), args.duration, args.output, args.voice)
