#!/usr/bin/env python3
"""Transcribe shorts with word-level timestamps (faster-whisper).
Usage: transcribe.py <out_dir> <video> [<video> ...]
Writes <slug>.json (segments + words) and <slug>.txt (timed sentences)."""
import json, os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

out = sys.argv[1]
model = WhisperModel("small.en", device="cpu", compute_type="int8")
for path in sys.argv[2:]:
    slug = os.path.splitext(os.path.basename(path))[0].replace(" [get-save.com]", "")
    pcm = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.float32)
    segs, info = model.transcribe(audio, language="en", word_timestamps=True, vad_filter=False, beam_size=5)
    S = []
    for s in segs:
        S.append(dict(start=round(s.start, 2), end=round(s.end, 2), text=s.text.strip(),
                      words=[dict(w=w.word.strip(), s=round(w.start, 2), e=round(w.end, 2)) for w in s.words]))
    json.dump(dict(file=os.path.basename(path), duration=info.duration, segments=S),
              open(os.path.join(out, slug + ".json"), "w"), indent=1, ensure_ascii=False)
    with open(os.path.join(out, slug + ".txt"), "w") as f:
        for s in S:
            f.write(f"[{s['start']:6.2f}-{s['end']:6.2f}] {s['text']}\n")
    print(slug, len(S), "segments", sum(len(s['words']) for s in S), "words", flush=True)
