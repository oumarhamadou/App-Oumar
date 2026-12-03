import React from "react";
import { Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { ARCHIVO, INTER } from "./fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outExpo = Easing.bezier(0.16, 1, 0.3, 1);

export type Keys = { frames: number[]; values: number[] };

type Enter =
  | "soft" // fade + de-blur, like the light lead-in words of the reference
  | "pop" // fast scale-down into place
  | "rise" // comes up from below
  | "cut"; // appears on the frame, no animation

export type WordProps = {
  text: string;
  /** Absolute frame the word appears on. */
  from: number;
  /** Absolute frame the word is gone (exclusive). */
  to: number;
  x: number;
  y: number;
  align?: "left" | "center" | "right";
  font?: "inter" | "archivo";
  size: number;
  weight?: number;
  /** Archivo width axis, 62 (condensed) to 125 (extended). */
  wdth?: number;
  /** Letter spacing in em. */
  tracking?: number;
  color?: string;
  italic?: boolean;
  /** Premiere-style "Difference" blend mode. */
  difference?: boolean;
  enter?: Enter;
  /** Fade-out length in frames before `to`. 0 = hard cut like the reference. */
  exit?: number;
  rotate?: number;
  /** Keyframes relative to `from`. */
  wdthKeys?: Keys;
  trackingKeys?: Keys;
  scaleXKeys?: Keys;
  scaleYKeys?: Keys;
  origin?: string;
  shadow?: boolean;
  lineHeight?: number;
};

const WordInner: React.FC<WordProps> = (p) => {
  const t = useCurrentFrame(); // relative to `from`
  const dur = p.to - p.from;
  const enter = p.enter ?? "soft";
  const exit = p.exit ?? 0;

  let opacity = 1;
  let blur = 0;
  let dy = 0;
  let scale = 1;
  if (enter === "soft") {
    opacity = interpolate(t, [0, 4], [0, 1], clamp);
    blur = interpolate(t, [0, 5], [8, 0], { ...clamp, easing: outExpo });
    dy = interpolate(t, [0, 6], [6, 0], { ...clamp, easing: outExpo });
  } else if (enter === "pop") {
    opacity = interpolate(t, [0, 2], [0, 1], clamp);
    blur = interpolate(t, [0, 4], [6, 0], clamp);
    scale = interpolate(t, [0, 7], [1.16, 1], { ...clamp, easing: outExpo });
  } else if (enter === "rise") {
    opacity = interpolate(t, [0, 4], [0, 1], clamp);
    blur = interpolate(t, [0, 6], [10, 0], clamp);
    dy = interpolate(t, [0, 10], [70, 0], { ...clamp, easing: outExpo });
  }
  if (exit > 0) {
    const out = interpolate(t, [dur - exit, dur], [1, 0], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    });
    opacity *= out;
    blur += (1 - out) * 10;
  }

  const k = (keys: Keys | undefined, fallback: number) =>
    keys
      ? interpolate(t, keys.frames, keys.values, { ...clamp, easing: outExpo })
      : fallback;

  const wdth = k(p.wdthKeys, p.wdth ?? 100);
  const tracking = k(p.trackingKeys, p.tracking ?? 0);
  const sx = k(p.scaleXKeys, 1);
  const sy = k(p.scaleYKeys, 1);
  const isArchivo = p.font === "archivo";
  const alignShift =
    p.align === "center" ? "-50%" : p.align === "right" ? "-100%" : "0%";

  return (
    <div
      style={{
        position: "absolute",
        left: p.x,
        top: p.y,
        whiteSpace: "pre",
        fontFamily: isArchivo ? ARCHIVO : INTER,
        fontSize: p.size,
        fontWeight: p.weight ?? 400,
        fontStyle: p.italic ? "italic" : "normal",
        fontVariationSettings: isArchivo
          ? `'wdth' ${wdth.toFixed(2)}`
          : undefined,
        letterSpacing: `${tracking}em`,
        lineHeight: p.lineHeight ?? 1,
        color: p.color ?? "white",
        mixBlendMode: p.difference ? "difference" : undefined,
        opacity,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        textShadow: p.shadow ? "0 2px 18px rgba(0,0,0,0.35)" : undefined,
        transformOrigin: p.origin ?? "50% 50%",
        translate: `${alignShift} ${dy}px`,
        rotate: p.rotate ? `${p.rotate}deg` : undefined,
        scale: `${scale * sx} ${scale * sy}`,
      }}
    >
      {p.text}
    </div>
  );
};

export const Word: React.FC<WordProps> = (p) => (
  <Sequence
    from={p.from}
    durationInFrames={p.to - p.from}
    layout="none"
    name={p.text}
  >
    <WordInner {...p} />
  </Sequence>
);

type LineProps = {
  /** [word, absolute frame it appears] */
  words: Array<[string, number]>;
  from: number;
  to: number;
  x: number;
  y: number;
  size?: number;
  weight?: number;
  color?: string;
  italic?: boolean;
  align?: "left" | "right";
};

const LineInner: React.FC<LineProps> = (p) => {
  const t = useCurrentFrame() + p.from; // absolute frame
  return (
    <div
      style={{
        position: "absolute",
        left: p.x,
        top: p.y,
        display: "flex",
        gap: "0.26em",
        whiteSpace: "pre",
        fontFamily: INTER,
        fontSize: p.size ?? 46,
        fontWeight: p.weight ?? 300,
        fontStyle: p.italic ? "italic" : "normal",
        lineHeight: 1,
        color: p.color ?? "rgba(255,255,255,0.94)",
        translate: p.align === "right" ? "-100% 0" : undefined,
      }}
    >
      {p.words.map(([w, at]) => {
        const r = t - at;
        const opacity = interpolate(r, [0, 4], [0, 1], clamp);
        const blur = interpolate(r, [0, 5], [8, 0], {
          ...clamp,
          easing: outExpo,
        });
        const dy = interpolate(r, [0, 6], [6, 0], {
          ...clamp,
          easing: outExpo,
        });
        return (
          <span
            key={`${w}-${at}`}
            style={{
              opacity,
              filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
              translate: `0 ${dy}px`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Line: React.FC<LineProps> = (p) => (
  <Sequence
    from={p.from}
    durationInFrames={p.to - p.from}
    layout="none"
    name={p.words.map((w) => w[0]).join(" ")}
  >
    <LineInner {...p} />
  </Sequence>
);
