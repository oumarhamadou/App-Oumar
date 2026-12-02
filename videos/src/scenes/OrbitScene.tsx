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
import { Icon } from "../components/Icons";
import type { Chip } from "../config";
import { fontFamily } from "../fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Chip slots (clockwise from the top), normalised to the orbit ellipse.
const SLOTS: [number, number][] = [
  [-0.04, -1],
  [0.92, -0.52],
  [0.98, 0.44],
  [0.0, 1],
  [-0.98, 0.42],
  [-0.92, -0.5],
];
const RX = 560;
const RY = 375;
const RINGS = [200, 340, 490, 660, 860, 1080];

const ChipView: React.FC<{
  chip: Chip;
  slot: [number, number];
  flashColor: string;
  exit?: number;
  index: number;
}> = ({ chip, slot, flashColor, exit, index }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const local = frame - chip.at;
  if (local < 0) return null;

  const pop = spring({ frame: local, fps, config: { damping: 12, stiffness: 220, mass: 0.5 } });
  const flash = interpolate(local, [2, 12], [1, 0], clamp);
  const drift = interpolate(local, [0, 24], [1.1, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const float = Math.sin((frame + index * 17) / 22) * 5;

  const leave =
    exit === undefined
      ? 0
      : interpolate(frame, [exit + index * 1.5, exit + 12 + index * 1.5], [0, 1], {
          ...clamp,
          easing: Easing.in(Easing.cubic),
        });

  const x = width / 2 + slot[0] * RX * drift * (1 - leave);
  const y = height / 2 + slot[1] * RY * drift * (1 - leave) + float;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        scale: String(interpolate(pop, [0, 1], [0.55, 1]) * (1 - 0.6 * leave)),
        opacity: 1 - leave,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "16px 30px 16px 20px",
        borderRadius: 999,
        background: interpolateColors(flash, [0, 1], ["#FFFFFF", flashColor]),
        border: `2px solid ${interpolateColors(flash, [0, 1], ["#E6E6EA", flashColor])}`,
        boxShadow: `0 6px 20px rgba(20,20,30,${0.06 * (1 - flash)})`,
        fontSize: 46,
        fontWeight: 500,
        color: "#2B2B30",
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ opacity: interpolate(local, [3, 9], [0.25, 1], clamp), display: "flex" }}>
        <Icon name={chip.icon} size={52} id={`chip-${index}`} />
      </div>
      <span style={{ opacity: interpolate(local, [3, 10], [0.3, 1], clamp) }}>{chip.label}</span>
    </div>
  );
};

/**
 * "Every tool, connected": concentric circles ripple out from the title and the
 * tool chips pop onto an orbit, each flashing the accent colour first.
 */
export const OrbitScene: React.FC<{
  title: string;
  chips: Chip[];
  flashColor: string;
  /** Frame (relative to this scene) where everything collapses to the centre. */
  exit?: number;
}> = ({ title, chips, flashColor, exit }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const collapse =
    exit === undefined
      ? 0
      : interpolate(frame, [exit + 4, exit + 16], [0, 1], {
          ...clamp,
          easing: Easing.in(Easing.cubic),
        });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FAFAFA", fontFamily }}>
      <svg width={width} height={height} style={{ position: "absolute" }}>
        {RINGS.map((r, i) => {
          const start = 4 + i * 3;
          const grow = interpolate(frame, [start, start + 16], [0.55, 1], {
            ...clamp,
            easing: Easing.out(Easing.cubic),
          });
          const breathe = 1 + frame * 0.0006;
          return (
            <circle
              key={r}
              cx={width / 2}
              cy={height / 2}
              r={r * grow * breathe * (1 - 0.7 * collapse)}
              fill="none"
              stroke="#E4E4E8"
              strokeWidth={2}
              opacity={interpolate(frame, [start, start + 6], [0, 1], clamp) * (1 - collapse)}
            />
          );
        })}
      </svg>

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          fontSize: 76,
          fontWeight: 500,
          letterSpacing: -1.5,
          color: "#2E2E33",
          opacity: interpolate(frame, [0, 3], [0, 1], clamp) * (1 - collapse),
          scale: String(
            interpolate(frame, [0, 12], [0.94, 1], {
              ...clamp,
              easing: Easing.out(Easing.cubic),
            }) *
              (1 - 0.15 * collapse),
          ),
        }}
      >
        {title}
      </AbsoluteFill>

      {chips.map((chip, i) => (
        <ChipView
          key={chip.label}
          chip={chip}
          slot={SLOTS[i % SLOTS.length]}
          flashColor={flashColor}
          exit={exit}
          index={i}
        />
      ))}
    </AbsoluteFill>
  );
};
