import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GradientCurve } from "../components/GradientCurve";
import { ScrambleText } from "../components/ScrambleText";
import { fontFamily } from "../fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Closing card of the Russian concept: the wordmark decodes like the opening
 * title, the accent drops in, the gradient bars from the intro slide back in on
 * both sides and the tagline follows the voice-over word by word.
 */
export const EndCard: React.FC<{
  brand: string;
  accent: string;
  tagline: string;
  brandAt: number;
  accentAt: number;
  taglineAt: number;
  palette: string[];
  scrambleColor: string;
}> = ({ brand, accent, tagline, brandAt, accentAt, taglineAt, palette, scrambleColor }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const cx = width / 2;
  const markY = height / 2 - 70;
  const taglineY = height / 2 + 95;

  const drop = spring({
    frame: frame - accentAt,
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.6 },
  });
  const words = tagline.split(" ");

  const slide = interpolate(frame, [accentAt - 4, accentAt + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const barLength = 230;
  const rest = 690;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAFAFA",
        fontFamily,
        opacity: interpolate(frame, [0, 6], [0, 1], clamp),
      }}
    >
      {slide > 0 && (
        <svg width={width} height={height} style={{ position: "absolute" }}>
          <GradientCurve
            x={interpolate(slide, [0, 1], [-barLength, cx - rest])}
            y={markY + 12}
            heading={0}
            curvature={0}
            length={barLength}
            thickness={11}
            palette={palette}
            offset={frame / 45}
          />
          <GradientCurve
            x={interpolate(slide, [0, 1], [width + barLength, cx + rest])}
            y={markY + 12}
            heading={Math.PI}
            curvature={0}
            length={barLength}
            thickness={11}
            palette={palette}
            offset={frame / 45 + 0.5}
          />
        </svg>
      )}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: markY,
          translate: "0px -50%",
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 34,
          fontSize: 168,
          fontWeight: 600,
          letterSpacing: -5,
          color: "#121214",
        }}
      >
        <ScrambleText
          text={brand}
          start={brandAt}
          duration={16}
          color="#121214"
          scrambleColor={scrambleColor}
          seed="brand"
        />
        <span
          style={{
            display: "inline-block",
            opacity: interpolate(frame, [accentAt, accentAt + 3], [0, 1], clamp),
            translate: `0px ${interpolate(drop, [0, 1], [-170, 0])}px`,
            rotate: `${interpolate(drop, [0, 1], [-8, 0])}deg`,
            backgroundImage: `linear-gradient(100deg, ${palette[0]}, ${palette[2]} 70%, ${palette[3]})`,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          {accent}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: taglineY,
          translate: "0px -50%",
          display: "flex",
          justifyContent: "center",
          gap: 18,
          fontSize: 60,
          fontWeight: 400,
          color: "#55545E",
          letterSpacing: -0.8,
        }}
      >
        {words.map((word, i) => {
          const at = taglineAt + i * 6;
          return (
            <span
              key={i}
              style={{
                opacity: interpolate(frame, [at, at + 6], [0, 1], clamp),
                translate: `0px ${interpolate(frame, [at, at + 10], [22, 0], {
                  ...clamp,
                  easing: Easing.out(Easing.cubic),
                })}px`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
