import React from "react";
import { interpolate, interpolateColors, random, useCurrentFrame } from "remotion";

const LATIN = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnopqrstuvwxyz0123456789#%&*+=/<>";
const CYRILLIC = "БГДЖЗИЛПФЦЧШЩЭЮЯбвгджзилпфцчшщэюя0123456789#%&*+=/<>";

/**
 * Text that "decodes": every letter flickers through random glyphs in an accent
 * colour, then locks onto its real character and fades to the final colour.
 */
export const ScrambleText: React.FC<{
  text: string;
  /** Frame (in the parent's timeline) where decoding starts. */
  start: number;
  /** Frames until the last letter is resolved. */
  duration: number;
  color: string;
  scrambleColor: string;
  seed: string;
  style?: React.CSSProperties;
}> = ({ text, start, duration, color, scrambleColor, seed, style }) => {
  const frame = useCurrentFrame();
  const chars = Array.from(text);
  const n = chars.length;
  const charset = /[Ѐ-ӿ]/.test(text) ? CYRILLIC : LATIN;

  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", ...style }}>
      {chars.map((ch, i) => {
        if (ch === " ") return <span key={i}> </span>;
        const appear = start + random(`${seed}-a-${i}`) * duration * 0.3;
        const resolve =
          start +
          duration * 0.35 +
          (n > 1 ? i / (n - 1) : 0) * duration * 0.5 +
          random(`${seed}-r-${i}`) * duration * 0.15;

        const visible = frame >= appear;
        const resolved = frame >= resolve;
        const tick = Math.floor(frame / 2);
        const glyph =
          charset[Math.floor(random(`${seed}-g-${i}-${tick}`) * charset.length)];
        const jitter = resolved ? 0 : (random(`${seed}-j-${i}-${tick}`) - 0.5) * 6;
        const flicker = resolved ? 1 : 0.55 + random(`${seed}-f-${i}-${tick}`) * 0.45;
        const settle = interpolate(frame, [resolve, resolve + 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const blur = interpolate(frame, [appear, appear + 4], [4, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <span
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              opacity: visible ? 1 : 0,
            }}
          >
            {/* The real character keeps the layout stable. */}
            <span
              style={{
                color: resolved
                  ? interpolateColors(settle, [0, 1], [scrambleColor, color])
                  : "transparent",
              }}
            >
              {ch}
            </span>
            {!resolved && (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  textAlign: "center",
                  color: scrambleColor,
                  opacity: flicker,
                  translate: `${jitter}px 0px`,
                  filter: `blur(${blur}px)`,
                }}
              >
                {glyph}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
};
