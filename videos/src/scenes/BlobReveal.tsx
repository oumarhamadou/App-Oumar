import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Reveals its children through a scalloped, wobbling circle that grows from the
 * centre of the frame (the "liquid" wipe between the dark and light scenes).
 */
export const BlobReveal: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const maxR = Math.hypot(width, height) / 2 + 80;

  const radius = interpolate(frame, [0, duration], [0, maxR], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.55, 0, 0.75, 0.6),
  });

  if (frame >= duration) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const points: string[] = [];
  const n = 160;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const wobble =
      1 +
      0.035 * Math.sin(a * 26 + frame * 0.9) +
      0.025 * Math.sin(a * 3 - frame * 0.5);
    const r = radius * wobble;
    points.push(
      `${(width / 2 + Math.cos(a) * r).toFixed(1)}px ${(height / 2 + Math.sin(a) * r).toFixed(1)}px`,
    );
  }

  return (
    <AbsoluteFill style={{ clipPath: `polygon(${points.join(",")})` }}>
      {children}
    </AbsoluteFill>
  );
};
