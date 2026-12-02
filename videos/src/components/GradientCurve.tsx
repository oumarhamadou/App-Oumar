import React from "react";
import { interpolateColors } from "remotion";

/** Samples a cyclic gradient at t (any real number, wraps every 1). */
export const sampleGradient = (palette: string[], t: number): string => {
  const wrapped = ((t % 1) + 1) % 1;
  const stops = [...palette, palette[0]];
  return interpolateColors(
    wrapped * palette.length,
    stops.map((_, i) => i),
    stops,
  );
};

/**
 * A stroke of constant curvature. With curvature = 0 it is a straight bar; with
 * curvature = 1/R it is an arc of a circle of radius R. Interpolating the
 * curvature morphs a bar into an arc. The colour follows the stroke.
 */
export const GradientCurve: React.FC<{
  /** Midpoint of the stroke. */
  x: number;
  y: number;
  /** Direction of travel at the midpoint, radians (screen coords, y down). */
  heading: number;
  curvature: number;
  length: number;
  thickness: number;
  palette: string[];
  /** Shifts the gradient along the stroke (0..1 = one full cycle). */
  offset: number;
  /** How many gradient cycles fit along the stroke. */
  spread?: number;
  segments?: number;
}> = ({
  x,
  y,
  heading,
  curvature,
  length,
  thickness,
  palette,
  offset,
  spread = 0.6,
  segments = 64,
}) => {
  const point = (s: number): [number, number] => {
    if (Math.abs(curvature) < 1e-6) {
      return [x + s * Math.cos(heading), y + s * Math.sin(heading)];
    }
    const a = heading + curvature * s;
    return [
      x + (Math.sin(a) - Math.sin(heading)) / curvature,
      y - (Math.cos(a) - Math.cos(heading)) / curvature,
    ];
  };

  const lines: React.ReactNode[] = [];
  for (let i = 0; i < segments; i++) {
    const s0 = -length / 2 + (length * i) / segments;
    const s1 = -length / 2 + (length * (i + 1.15)) / segments;
    const [x0, y0] = point(s0);
    const [x1, y1] = point(Math.min(s1, length / 2));
    lines.push(
      <line
        key={i}
        x1={x0}
        y1={y0}
        x2={x1}
        y2={y1}
        stroke={sampleGradient(palette, offset + (i / segments) * spread)}
        strokeWidth={thickness}
        strokeLinecap="butt"
      />,
    );
  }
  return <g>{lines}</g>;
};
