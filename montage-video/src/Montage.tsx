import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { cameraAt, H, W } from "./camera";
import { Line, Word } from "./Word";
import "./fonts";

const GOLD = "#E2C044";
const SOFT = "rgba(255,255,255,0.94)";
// Light grade applied identically to the footage and to the person cut-out.
const GRADE = "contrast(1.08) saturate(1.06) brightness(0.97)";

/** Footage seen through the virtual camera (punch-ins, pushes, shake). */
const Camera: React.FC<{ children: React.ReactNode; grade?: boolean }> = ({
  children,
  grade = true,
}) => {
  const frame = useCurrentFrame();
  const { s, tx, ty } = cameraAt(frame);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          transformOrigin: "0 0",
          translate: `${tx}px ${ty}px`,
          scale: s,
          filter: grade ? GRADE : undefined,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Frames where a word sits behind the speaker: [start, end)
const BEHIND_WINDOWS: ReadonlyArray<readonly [number, number]> = [
  [6, 25], // MONEY
  [130, 159], // CHANGE
  [242, 259], // PROSPER
  [378, 467], // CAN / NOT
];

/**
 * The speaker (and everything in front of the green wall), keyed per frame.
 * Stacked above "behind" text so the words sit on the wall, behind the person.
 */
const PersonCutout: React.FC = () => {
  const frame = useCurrentFrame();
  if (!BEHIND_WINDOWS.some(([a, b]) => frame >= a && frame < b)) return null;
  return (
    <Camera>
      <Img
        src={staticFile(`cutout/${String(frame).padStart(4, "0")}.webp`)}
        style={{ position: "absolute", left: 0, top: 0, width: W, height: H }}
      />
    </Camera>
  );
};

/** Full-frame invert (Difference with white) for a hit. */
const InvertFlash: React.FC<{ from: number; frames: number }> = ({
  from,
  frames,
}) => (
  <Sequence
    from={from}
    durationInFrames={frames}
    layout="none"
    name="Invert flash"
  >
    <AbsoluteFill
      style={{ backgroundColor: "white", mixBlendMode: "difference" }}
    />
  </Sequence>
);

const FadeOut: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "black",
        opacity: interpolate(frame, [from, to - 1], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    />
  );
};

export const Montage: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {/* 1 — Footage (original sound kept, no music) */}
      <Camera>
        <OffthreadVideo
          src={staticFile("source.mp4")}
          style={{ width: W, height: H }}
          // Original voice only; short fade on the room tone at the very end.
          volume={(f) =>
            interpolate(f, [501, 514], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Camera>

      {/* 2 — Text BEHIND the speaker, pinned to the wall (moves with the camera) */}
      <Camera>
        <Word
          text="MONEY"
          from={6}
          to={25}
          x={615}
          y={110}
          font="archivo"
          size={165}
          weight={850}
          wdth={108}
          tracking={-0.01}
          enter="pop"
        />
        <Word
          text="CHANGE"
          from={130}
          to={159}
          x={650}
          y={158}
          font="archivo"
          size={215}
          weight={800}
          wdth={62}
          enter="pop"
        />
        <Word
          text="PROSPER"
          from={242}
          to={259}
          x={800}
          y={170}
          font="archivo"
          size={118}
          weight={800}
          wdth={82}
          color={GOLD}
          enter="rise"
        />
        <Word
          text={"CAN\nNOT"}
          from={378}
          to={467}
          x={762}
          y={140}
          font="archivo"
          size={188}
          weight={800}
          wdth={75}
          lineHeight={0.86}
          enter="pop"
          origin="0% 0%"
        />
      </Camera>

      {/* 3 — Person cut-out, only while a word sits behind them */}
      <PersonCutout />

      {/* 4 — Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)",
        }}
      />

      {/* 5 — Text IN FRONT */}
      {/* "Money is freedom." */}
      <Word
        text="is"
        from={11}
        to={25}
        x={640}
        y={372}
        size={46}
        weight={300}
        color={SOFT}
      />
      <Word
        text="freedom."
        from={15}
        to={25}
        x={632}
        y={414}
        size={128}
        weight={900}
        tracking={-0.045}
        color={GOLD}
        enter="pop"
        origin="0% 50%"
      />

      {/* "Money is power." */}
      <Line
        words={[
          ["money", 25],
          ["is", 30],
        ]}
        from={25}
        to={46}
        x={196}
        y={520}
      />
      <Word
        text="POWER"
        from={36}
        to={46}
        x={726}
        y={566}
        align="center"
        size={286}
        weight={500}
        difference
        enter="cut"
        trackingKeys={{ frames: [0, 9], values: [0.22, 0.05] }}
        scaleXKeys={{ frames: [0, 9], values: [1.06, 1] }}
      />

      {/* "Money is flexibility." + pause */}
      <Line
        words={[
          ["money", 46],
          ["is", 51],
        ]}
        from={46}
        to={110}
        x={112}
        y={588}
      />
      <Word
        text="flexibility."
        from={58}
        to={110}
        x={640}
        y={636}
        align="center"
        font="archivo"
        size={132}
        weight={800}
        exit={8}
        enter="cut"
        wdthKeys={{ frames: [0, 9, 20, 50], values: [62, 125, 96, 110] }}
      />

      {/* "When change happens," */}
      <Word
        text="when"
        from={126}
        to={159}
        x={684}
        y={108}
        size={46}
        weight={300}
        color={SOFT}
      />
      <Word
        text="happens,"
        from={140}
        to={159}
        x={1384}
        y={352}
        align="right"
        size={46}
        weight={300}
        color={SOFT}
      />

      {/* "those people who can afford to adapt" */}
      <Line
        words={[
          ["those", 159],
          ["people", 164],
          ["who", 177],
          ["can", 184],
        ]}
        from={159}
        to={218}
        x={100}
        y={520}
      />
      <Word
        text="afford"
        from={189}
        to={218}
        x={94}
        y={572}
        size={150}
        weight={900}
        tracking={-0.045}
        color={GOLD}
        enter="pop"
        origin="0% 50%"
      />
      <Word
        text="to"
        from={199}
        to={218}
        x={600}
        y={596}
        size={46}
        weight={300}
        color={SOFT}
      />
      <Word
        text="ADAPT"
        from={209}
        to={218}
        x={92}
        y={735}
        font="archivo"
        size={176}
        weight={800}
        wdth={125}
        difference
        enter="pop"
        origin="0% 50%"
      />

      {/* "can prosper" */}
      <Word
        text="can"
        from={218}
        to={259}
        x={816}
        y={108}
        size={46}
        weight={300}
        color={SOFT}
      />

      {/* "and take advantage of those opportunities." */}
      <Line
        words={[
          ["and", 259],
          ["take", 267],
        ]}
        from={259}
        to={319}
        x={840}
        y={150}
      />
      <Word
        text="advantage"
        from={272}
        to={319}
        x={832}
        y={196}
        size={104}
        weight={900}
        tracking={-0.04}
        difference
        enter="pop"
        origin="0% 50%"
      />
      <Line
        words={[
          ["of", 284],
          ["those", 293],
        ]}
        from={284}
        to={319}
        x={840}
        y={320}
      />
      <Word
        text="opportunities."
        from={298}
        to={319}
        x={726}
        y={770}
        align="center"
        font="archivo"
        size={124}
        weight={700}
        wdth={70}
        color={GOLD}
        enter="pop"
      />

      {/* "And those who cannot afford to be flexible get…" */}
      {/* lead-in pinned to the wall above "CAN / NOT", in front of the speaker */}
      <Camera grade={false}>
        <Line
          words={[
            ["and", 320],
            ["those", 344],
            ["who", 353],
          ]}
          from={320}
          to={467}
          x={768}
          y={112}
          size={40}
        />
      </Camera>
      <Word
        text="afford"
        from={386}
        to={467}
        x={1330}
        y={566}
        align="right"
        size={58}
        weight={300}
        italic
        color={SOFT}
      />
      <Line
        words={[
          ["to", 401],
          ["be", 422],
        ]}
        from={401}
        to={467}
        x={872}
        y={640}
      />
      <Word
        text="flexible"
        from={425}
        to={467}
        x={862}
        y={684}
        font="archivo"
        size={110}
        weight={800}
        color={GOLD}
        enter="cut"
        origin="0% 50%"
        wdthKeys={{ frames: [0, 6, 12], values: [62, 118, 66] }}
      />
      <Word
        text="get"
        from={441}
        to={467}
        x={872}
        y={812}
        size={58}
        weight={300}
        color={SOFT}
      />

      {/* "CRUSHED." */}
      <Word
        text="CRUSHED."
        from={467}
        to={515}
        x={726}
        y={590}
        align="center"
        font="archivo"
        size={185}
        weight={900}
        wdth={125}
        difference
        enter="cut"
        origin="50% 100%"
        scaleYKeys={{ frames: [0, 4, 11, 48], values: [2.1, 0.7, 1, 0.82] }}
        scaleXKeys={{ frames: [0, 4, 12], values: [0.7, 1.08, 1] }}
      />
      <InvertFlash from={467} frames={2} />

      {/* 6 — Out */}
      <FadeOut from={501} to={515} />
    </AbsoluteFill>
  );
};
