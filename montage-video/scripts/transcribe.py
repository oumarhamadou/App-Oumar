"""Word-level transcript (faster-whisper) used to time every word of the edit.

Usage: python3 scripts/transcribe.py <16 kHz mono wav> <model, e.g. large-v3> <out.json>
"""

import json
import sys
import wave

import numpy as np
from faster_whisper import WhisperModel

wav, model_name, out_path = sys.argv[1:4]
model = WhisperModel(model_name, device="cpu", compute_type="int8")
with wave.open(wav) as wf:
    audio = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
segments, info = model.transcribe(audio, word_timestamps=True, beam_size=5)
out = {"language": info.language, "segments": []}
for s in segments:
    out["segments"].append({
        "start": s.start,
        "end": s.end,
        "text": s.text,
        "words": [{"w": w.word, "s": round(w.start, 3), "e": round(w.end, 3)} for w in s.words],
    })
with open(out_path, "w") as fh:
    json.dump(out, fh, indent=1, ensure_ascii=False)
print(" ".join(s["text"] for s in out["segments"]))
