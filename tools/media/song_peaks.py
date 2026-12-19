"""Writes the song's waveform peaks, so the page draws the waveform without
downloading the whole song first and the song can stream.

Run after changing public/media/song.mp3:
    python tools/media/song_peaks.py
Needs ffmpeg (FFMPEG env var, or on PATH).
"""

import json
import os
import struct
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SONG = ROOT / "public/media/song.mp3"
OUT = ROOT / "src/hooks/providers/songPeaks.json"
RATE = 8000  # samples per second: plenty for peaks
PEAKS = 600  # more than the widest waveform has bars

ffmpeg = os.environ.get("FFMPEG", "ffmpeg")
raw = subprocess.run(
    [ffmpeg, "-loglevel", "error", "-i", str(SONG), "-ac", "1", "-ar", str(RATE),
     "-f", "f32le", "-"],
    check=True, capture_output=True,
).stdout
samples = struct.unpack(f"<{len(raw) // 4}f", raw)
size = len(samples) / PEAKS
peaks = [
    round(max(abs(s) for s in samples[int(i * size):int((i + 1) * size)]), 3)
    for i in range(PEAKS)
]
top = max(peaks) or 1
OUT.write_text(json.dumps({
    "duration": round(len(samples) / RATE, 2),
    "peaks": [round(p / top, 3) for p in peaks],
}) + "\n")
print(f"{OUT.relative_to(ROOT)}: {PEAKS} peaks, {len(samples) / RATE:.1f} s")
