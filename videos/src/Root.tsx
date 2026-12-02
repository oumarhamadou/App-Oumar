import React from "react";
import { Composition } from "remotion";
import { FPS, frConfig, ruConfig, ruNoVoiceConfig, type PromoConfig } from "./config";
import { Promo } from "./Promo";

const PromoComposition: React.FC<{ config: PromoConfig }> = ({ config }) => (
  <Composition
    id={config.id}
    component={Promo}
    durationInFrames={config.durationInFrames}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ config, withAudio: true }}
  />
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <PromoComposition config={frConfig} />
      <PromoComposition config={ruConfig} />
      <PromoComposition config={ruNoVoiceConfig} />
    </>
  );
};
