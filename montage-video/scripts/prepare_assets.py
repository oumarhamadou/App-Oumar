"""Prepares the footage assets used by the Montage composition.

Usage:  python3 scripts/prepare_assets.py <source video>

1. Transcodes the source to public/source.mp4 (H.264, constant 30 fps, BT.709).
2. Writes public/cutout/NNNN.webp: every frame with the green wall keyed out,
   so words can be placed behind the speaker.
3. Tracks the speaker's face and writes src/data/face.ts (zoom focus).

Needs ffmpeg, numpy and opencv-python-headless.
"""

import os
import subprocess
import sys
import tempfile

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOP_BAR = 34  # the source footage has a 34px black bar at the top


def transcode(src: str, dst: str) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", src, "-map", "0:v:0", "-map", "0:a:0",
         "-c:v", "libx264", "-preset", "slow", "-crf", "13", "-pix_fmt", "yuv420p",
         "-r", "30", "-fps_mode", "cfr", "-colorspace", "bt709", "-color_primaries", "bt709",
         "-color_trc", "bt709", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", dst],
        check=True,
    )


def key_green_wall(frame_bgr: np.ndarray) -> np.ndarray:
    """Alpha mask: 1 for people/objects, 0 for the green wall."""
    f = frame_bgr.astype(np.float32) / 255.0
    b, g, r = f[..., 0], f[..., 1], f[..., 2]
    fg = 1 - np.clip((g - np.maximum(r, b) - 0.02) / 0.05, 0, 1)
    hard = (fg > 0.5).astype(np.uint8)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))
    closed = cv2.morphologyEx(hard, cv2.MORPH_CLOSE, kernel)  # fills the green gown trim
    holes = cv2.GaussianBlur((closed & (1 - hard)).astype(np.float32), (0, 0), 1.2)
    a = cv2.GaussianBlur(np.maximum(fg, holes), (0, 0), 0.8)
    a[:TOP_BAR] = 0
    return np.clip(a, 0, 1)


def face_center(frame_bgr: np.ndarray, width: int, height: int):
    """Centre of the largest skin-coloured blob in the upper half, left 72% of the frame."""
    f = frame_bgr.astype(np.float32) / 255.0
    b, g, r = f[..., 0], f[..., 1], f[..., 2]
    skin = ((r > 0.35) & (r > g + 0.04) & (g > b) & (r - b > 0.12)).astype(np.uint8)
    skin[int(0.5 * height):, :] = 0
    skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    n, _, stats, centroids = cv2.connectedComponentsWithStats(skin)
    candidates = [(stats[k, 4], k) for k in range(1, n) if centroids[k][0] < width * 0.72]
    if not candidates:
        return None
    _, k = max(candidates)
    return centroids[k]


def smooth(v: np.ndarray, sigma: int) -> np.ndarray:
    k = np.exp(-0.5 * (np.arange(-3 * sigma, 3 * sigma + 1) / sigma) ** 2)
    k /= k.sum()
    return np.convolve(np.pad(v, 3 * sigma, mode="edge"), k, mode="valid")


def main() -> None:
    src = sys.argv[1]
    public = os.path.join(ROOT, "public")
    os.makedirs(os.path.join(public, "cutout"), exist_ok=True)
    video = os.path.join(public, "source.mp4")
    transcode(src, video)

    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-start_number", "0",
                        os.path.join(tmp, "%04d.png")], check=True)
        names = sorted(n for n in os.listdir(tmp) if n.endswith(".png"))
        samples = []
        for i, name in enumerate(names):
            im = cv2.imread(os.path.join(tmp, name))
            h, w = im.shape[:2]
            alpha = (key_green_wall(im) * 255).astype(np.uint8)
            cv2.imwrite(os.path.join(public, "cutout", f"{i:04d}.webp"),
                        np.dstack([im, alpha]), [cv2.IMWRITE_WEBP_QUALITY, 92])
            if i % 5 == 0:
                c = face_center(im, w, h)
                if c is not None:
                    samples.append((i, c[0], c[1]))

    frames = np.arange(len(names))
    fr = np.array([s[0] for s in samples])
    x = smooth(np.interp(frames, fr, [s[1] for s in samples]), 6)
    y = smooth(np.interp(frames, fr, [s[2] for s in samples]), 10) - 40  # blob includes the neck
    pts = ",".join(f"[{a:.0f},{b:.0f}]" for a, b in zip(x, y))
    with open(os.path.join(ROOT, "src", "data", "face.ts"), "w") as fh:
        fh.write(
            "// Speaker face position (source pixels) per frame, tracked from the footage and smoothed.\n"
            "// Used as the zoom focus so every punch-in stays on the speaker.\n"
            f"export const FACE: ReadonlyArray<readonly [number, number]> = [{pts}];\n"
        )
    print(f"{len(names)} frames prepared")


if __name__ == "__main__":
    main()
