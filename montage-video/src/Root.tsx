import { Composition } from "remotion";
import { Montage } from "./Montage";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Montage"
      component={Montage}
      // Same shape, frame rate and length as the original footage.
      durationInFrames={515}
      fps={30}
      width={1452}
      height={1080}
    />
  );
};
