#!/usr/bin/env bash
# Regenerates the Russian voice-over with Piper TTS (offline neural TTS).
#
# Prerequisites:
#   pip install piper-tts numpy scipy
#   Voice model (CC0 dataset), downloaded next to this script or anywhere else:
#     https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/denis/medium
#     -> ru_RU-denis-medium.onnx + ru_RU-denis-medium.onnx.json
#
# Usage: VOICE=/path/to/ru_RU-denis-medium.onnx bash scripts/make_voice.sh
#
# Piper adds a little randomness to each take: listen to (or transcribe) the
# result, re-run if a word sounds off, and re-check the frame timings in
# src/config.ts and scripts/make_audio.py if the durations change.
# The acute accents (U+0301) force the word stress.
set -euo pipefail
cd "$(dirname "$0")/.."
VOICE="${VOICE:?Set VOICE to the path of ru_RU-denis-medium.onnx}"
OUT=public/audio/ru
mkdir -p "$OUT"

say() { # $1 = output file, $2 = text
  echo "$2" | piper -m "$VOICE" --length-scale 0.95 --noise-scale 0.5 \
    --noise-w-scale 0.333 --sentence-silence 0.15 -f "$1"
}

say "$OUT/vo1_raw.wav" "Созда́йте своё — сле́дующее большо́е де́ло."
say "$OUT/vo2.wav" "Ваш рабо́чий проце́сс — про́ще и быстре́е."
say "$OUT/vo3.wav" "Все сервисы — на свя́зи. Алиса, Диск, Телемо́ст, Докуме́нты, Мессенджер, Почта."
say "$OUT/vo4.wav" "Я́ндекс три́ста шестьдеся́т. Всё для рабо́ты — в одно́м ме́сте."

# Line 1: insert a 0.3 s breath after "своё" so the title has time to land
# before "следующее большое дело" (the cut point is the quietest spot ~1.17 s).
python - <<'EOF'
import numpy as np
from scipy.io import wavfile
sr, x = wavfile.read("public/audio/ru/vo1_raw.wav")
win = int(0.02 * sr)
lo, hi = int(1.0 * sr), int(1.35 * sr)
energy = [np.abs(x[i:i + win].astype(float)).mean() for i in range(lo, hi, win)]
cut = lo + int(np.argmin(energy)) * win
y = np.concatenate([x[:cut], np.zeros(int(0.3 * sr), x.dtype), x[cut:]])
wavfile.write("public/audio/ru/vo1.wav", sr, y)
EOF
rm "$OUT/vo1_raw.wav"
echo "Voice-over written to $OUT. Now run: python scripts/make_audio.py ru"
