import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import type { PromoConfig } from "./config";
import { BlobReveal } from "./scenes/BlobReveal";
import { DarkIntro } from "./scenes/DarkIntro";
import { EndCard } from "./scenes/EndCard";
import { GridScene } from "./scenes/GridScene";
import { OrbitScene } from "./scenes/OrbitScene";

export const Promo: React.FC<{ config: PromoConfig; withAudio?: boolean }> = ({
  config,
  withAudio = true,
}) => {
  const t = config.timing;
  const gridDuration = t.orbit - t.blob;
  const orbitDuration = (t.end ?? config.durationInFrames) - t.orbit + (t.end ? 8 : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence name="Intro" durationInFrames={t.blob + t.blobDur}>
        <DarkIntro config={config} />
      </Sequence>

      <Sequence name="Workflow" from={t.blob} durationInFrames={gridDuration}>
        <BlobReveal duration={t.blobDur}>
          <GridScene
            title={config.workflow}
            subtitle={config.workflowSub}
            titleAt={t.workflowText - t.blob}
            subtitleAt={t.workflowSub !== undefined ? t.workflowSub - t.blob : undefined}
            duration={gridDuration}
          />
        </BlobReveal>
      </Sequence>

      <Sequence name="Connected" from={t.orbit} durationInFrames={orbitDuration}>
        <OrbitScene
          title={config.connected}
          chips={config.chips}
          flashColor={config.flashColor}
          exit={t.orbitExit}
        />
      </Sequence>

      {config.endCard && t.end !== undefined && (
        <Sequence name="End card" from={t.end}>
          <EndCard
            {...config.endCard}
            palette={config.palette}
            scrambleColor={config.scrambleColor}
          />
        </Sequence>
      )}

      {withAudio && config.audio && <Audio src={staticFile(config.audio)} />}
    </AbsoluteFill>
  );
};
