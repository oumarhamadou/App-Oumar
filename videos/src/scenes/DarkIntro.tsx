import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GradientCurve } from "../components/GradientCurve";
import { ScrambleText } from "../components/ScrambleText";
import type { PromoConfig } from "../config";
import { fontFamily } from "../fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Black opening: word 1 decodes, word 2 drops in, the title pulls back, then
 * the "next big thing" line arrives between two gradient bars that bend into
 * a spinning ring.
 */
export const DarkIntro: React.FC<{ config: PromoConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = config.timing;
  const cx = width / 2;
  const cy = height / 2;

  // ---------- Title: word 1 + word 2 ----------
  const drop = spring({
    frame: frame - t.w2,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.6 },
  });
  const titleVisible = frame < t.swap;

  // ---------- "Next big thing" ----------
  const lines = config.bigThing;
  const allChars = lines.join("").length;
  const R = 270; // ring radius
  const barLength = interpolate(frame, [t.swap, t.bend, t.bend + 14, t.blob + t.blobDur], [300, 360, R * Math.PI * 0.62, R * Math.PI * 0.82], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  // Bars slide in from the screen edges.
  const slide = interpolate(frame, [t.swap, t.bend], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const restGap = R + 70 + 180;
  const lineLeftX = interpolate(slide, [0, 1], [-220, cx - restGap]);
  const lineRightX = interpolate(slide, [0, 1], [width + 220, cx + restGap]);

  // Bend into a ring, then spin.
  const p = interpolate(frame, [t.bend, t.bend + 14], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const phi = interpolate(frame, [t.bend, t.blob + t.blobDur], [0, Math.PI * 1.7], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.3, 1),
  });
  const ringLeft = {
    x: cx + R * Math.cos(Math.PI + phi),
    y: cy + R * Math.sin(Math.PI + phi),
    h: -Math.PI / 2 + phi,
  };
  const ringRight = {
    x: cx + R * Math.cos(phi),
    y: cy + R * Math.sin(phi),
    h: Math.PI / 2 + phi,
  };
  const flow = frame / 40;
  const barsOpacity = interpolate(frame, [t.swap - 1, t.swap + 2], [0, 1], clamp);
  const ringPulse = 1 + 0.02 * Math.sin((frame - t.bend) / 4) * p;

  let charIndex = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", fontFamily }}>
      {titleVisible && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            scale: interpolate(frame, [t.shrink, t.shrink + 8], [1, 0.46], {
              ...clamp,
              easing: Easing.bezier(0.7, 0, 0.2, 1),
            }),
          }}
        >
          <div
            style={{
              fontSize: 128,
              fontWeight: 500,
              color: "#fff",
              letterSpacing: -2,
              display: "flex",
              gap: interpolate(frame, [t.shrink, t.shrink + 6, t.shrink + 14], [32, 64, 32], clamp),
            }}
          >
            <ScrambleText
              text={config.words[0]}
              start={t.w1}
              duration={Math.max(10, Math.min(20, t.w2 - t.w1))}
              color="#ffffff"
              scrambleColor={config.scrambleColor}
              seed="w1"
            />
            <span
              style={{
                display: "inline-block",
                opacity: interpolate(frame, [t.w2, t.w2 + 3], [0, 1], clamp),
                translate: `0px ${interpolate(drop, [0, 1], [-150, 0])}px`,
                rotate: `${interpolate(drop, [0, 1], [-6, 0])}deg`,
              }}
            >
              <ScrambleText
                text={config.words[1]}
                start={t.w2}
                duration={9}
                color="#ffffff"
                scrambleColor={config.scrambleColor}
                seed="w2"
              />
            </span>
          </div>
        </AbsoluteFill>
      )}

      {frame >= t.swap && (
        <>
          <AbsoluteFill style={{ opacity: barsOpacity }}>
            <svg width={width} height={height} style={{ scale: String(ringPulse) }}>
              <GradientCurve
                x={interpolate(p, [0, 1], [lineLeftX, ringLeft.x])}
                y={interpolate(p, [0, 1], [cy, ringLeft.y])}
                heading={interpolate(p, [0, 1], [0, ringLeft.h])}
                curvature={p / R}
                length={barLength}
                thickness={11}
                palette={config.palette}
                offset={flow}
              />
              <GradientCurve
                x={interpolate(p, [0, 1], [lineRightX, ringRight.x])}
                y={interpolate(p, [0, 1], [cy, ringRight.y])}
                heading={interpolate(p, [0, 1], [Math.PI, ringRight.h])}
                curvature={p / R}
                length={barLength}
                thickness={11}
                palette={config.palette}
                offset={flow + 0.5}
              />
            </svg>
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
              color: "#fff",
              fontSize: 66,
              fontWeight: 500,
              lineHeight: 1.08,
              letterSpacing: -0.5,
            }}
          >
            {lines.map((line, li) => (
              <div key={li} style={{ whiteSpace: "pre" }}>
                {Array.from(line).map((ch, ci) => {
                  const idx = charIndex++;
                  const at = t.swap + (idx / allChars) * 9;
                  return (
                    <span
                      key={ci}
                      style={{
                        color: interpolateColors(frame, [at, at + 6], ["#555", "#fff"]),
                        opacity: interpolate(frame, [at - 1, at + 1], [0, 1], clamp),
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            ))}
          </AbsoluteFill>
        </>
      )}
    </AbsoluteFill>
  );
};
