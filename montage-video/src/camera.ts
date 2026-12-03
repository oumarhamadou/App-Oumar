import { Easing, interpolate } from "remotion";
import { FACE } from "./data/face";

export const W = 1452;
export const H = 1080;
// The source has a 34px black bar at the top: the camera never shows it.
const TOP_BAR = 34;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = Easing.bezier(0.45, 0, 0.55, 1);

// Short punch that rises in 3 frames and decays: used to hit key words.
const bump = (frame: number, at: number, amount: number) => {
  if (frame < at) return 0;
  const t = frame - at;
  return (
    amount * Math.sin(Math.min(1, t / 3) * (Math.PI / 2)) * Math.exp(-t / 7)
  );
};

// Decaying hand-held shake for impacts.
const shake = (frame: number, at: number, amp: number) => {
  if (frame < at) return [0, 0] as const;
  const t = frame - at;
  const k = amp * Math.exp(-t / 5);
  return [k * Math.sin(t * 2.3), k * Math.cos(t * 2.9)] as const;
};

/**
 * Scale of the virtual camera for each frame.
 * One continuous take, cut into shots with punch-ins on the beat of the speech.
 */
export const cameraScale = (f: number): number => {
  // "Money is freedom."
  if (f < 25) return interpolate(f, [0, 25], [1.06, 1.1], clamp);
  // "Money is power."  (punch-in)
  if (f < 46)
    return interpolate(f, [25, 46], [1.28, 1.32], clamp) + bump(f, 36, 0.03);
  // "Money is flexibility." (tighter) then a slow pull-back through the pause
  if (f < 76) return interpolate(f, [46, 76], [1.46, 1.5], clamp);
  if (f < 159)
    return (
      interpolate(f, [76, 122, 159], [1.5, 1.07, 1.12], {
        ...clamp,
        easing: smooth,
      }) + bump(f, 130, 0.05)
    );
  // "those people who can afford to adapt"
  if (f < 218)
    return interpolate(f, [159, 218], [1.24, 1.3], clamp) + bump(f, 209, 0.03);
  // "can prosper"
  if (f < 259)
    return interpolate(f, [218, 259], [1.08, 1.12], clamp) + bump(f, 242, 0.05);
  // "and take advantage of those opportunities."
  if (f < 319)
    return interpolate(f, [259, 319], [1.3, 1.36], clamp) + bump(f, 272, 0.025);
  // "And those who cannot afford to be flexible" — slow dramatic push
  if (f < 437)
    return (
      interpolate(f, [319, 437], [1.04, 1.22], { ...clamp, easing: smooth }) +
      bump(f, 378, 0.03)
    );
  // "get…" — tense hold
  if (f < 467) return interpolate(f, [437, 467], [1.3, 1.34], clamp);
  // "CRUSHED." — impact
  return interpolate(f, [467, 475, 515], [1.72, 1.6, 1.64], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
};

export const cameraAt = (frame: number) => {
  const f = Math.max(0, Math.min(FACE.length - 1, Math.round(frame)));
  const s = cameraScale(frame);
  const [fx, fy] = FACE[f];
  // Zoom into the face: the face keeps its on-screen position.
  let tx = fx - s * fx;
  let ty = fy - s * fy;
  const [sx, sy] = shake(frame, 467, 16);
  tx += sx;
  ty += sy;
  // Keep the picture filling the frame (and hide the top black bar).
  tx = Math.min(0, Math.max(W - s * W, tx));
  ty = Math.min(-s * TOP_BAR, Math.max(H - s * H, ty));
  return { s, tx, ty };
};
