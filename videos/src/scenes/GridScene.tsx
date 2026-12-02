import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Sparkle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg
    width={22}
    height={22}
    viewBox="0 0 20 20"
    style={{ position: "absolute", left: x - 11, top: y - 11 }}
  >
    <path
      d="M10 0 C10.6 6 14 9.4 20 10 C14 10.6 10.6 14 10 20 C9.4 14 6 10.6 0 10 C6 9.4 9.4 6 10 0Z"
      fill="#A7A6B0"
    />
  </svg>
);

/**
 * Light "workflow" scene: a 3×3 grid of soft panels around a central band that
 * holds the title. The grid slowly tightens around the text.
 */
export const GridScene: React.FC<{
  title: string;
  subtitle?: string;
  /** Frame (relative to this scene) where the title letters start appearing. */
  titleAt: number;
  subtitleAt?: number;
  duration: number;
}> = ({ title, subtitle, titleAt, subtitleAt, duration }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2;

  const ease = Easing.bezier(0.45, 0, 0.25, 1);
  const w = interpolate(frame, [0, duration], [1280, 1150], { ...clamp, easing: ease });
  const h = interpolate(
    frame,
    [0, duration],
    subtitle ? [500, 400] : [470, 300],
    { ...clamp, easing: ease },
  );
  const settle = interpolate(frame, [0, 16], [1.08, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const left = cx - w / 2;
  const right = cx + w / 2;
  const top = cy - h / 2;
  const bottom = cy + h / 2;
  const panel = "#EEEDF2";
  const line = "#E0DFE6";
  const chars = Array.from(title);

  return (
    <AbsoluteFill style={{ backgroundColor: "#F8F8FA", fontFamily, scale: String(settle) }}>
      <div style={{ position: "absolute", left, width: w, top: 0, height: top, background: panel }} />
      <div style={{ position: "absolute", left, width: w, top: bottom, bottom: 0, background: panel }} />
      <div style={{ position: "absolute", left: 0, width: left, top, height: h, background: panel }} />
      <div style={{ position: "absolute", left: right, right: 0, top, height: h, background: panel }} />
      <div style={{ position: "absolute", left, width: w, top, height: h, background: "#FDFDFD" }} />

      <div style={{ position: "absolute", left: left - 1, width: 2, top: 0, bottom: 0, background: line }} />
      <div style={{ position: "absolute", left: right - 1, width: 2, top: 0, bottom: 0, background: line }} />
      <div style={{ position: "absolute", top: top - 1, height: 2, left: 0, right: 0, background: line }} />
      <div style={{ position: "absolute", top: bottom - 1, height: 2, left: 0, right: 0, background: line }} />

      <Sparkle x={left} y={top} />
      <Sparkle x={right} y={bottom} />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ fontSize: 100, fontWeight: 500, letterSpacing: -2, whiteSpace: "pre" }}>
          {chars.map((ch, i) => {
            const at = titleAt + (i / chars.length) * 10;
            return (
              <span
                key={i}
                style={{
                  color: interpolateColors(frame, [at, at + 7], ["#C9C8CF", "#121214"]),
                  opacity: interpolate(frame, [at - 1, at + 1], [0, 1], clamp),
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        {subtitle && subtitleAt !== undefined && (
          <div
            style={{
              fontSize: 52,
              fontWeight: 400,
              color: "#7C7B86",
              letterSpacing: -0.5,
              opacity: interpolate(frame, [subtitleAt, subtitleAt + 8], [0, 1], clamp),
              translate: `0px ${interpolate(frame, [subtitleAt, subtitleAt + 10], [18, 0], {
                ...clamp,
                easing: Easing.out(Easing.cubic),
              })}px`,
            }}
          >
            {subtitle}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
