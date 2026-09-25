import * as React from "react";

import WIconContainer from "./WIconContainer";

const WFramerate: React.FC = () => {
  if (!game.isLocalhost || game.isReadOnly()) {
    return null;
  }

  const getTooltip = () => {
    const fps = game.fps;
    return (
      " avg: " +
      fps.avg.toFixed() +
      " ms [" +
      fps.avg0.toFixed() +
      "." +
      fps.avg1.toFixed() +
      "." +
      fps.avg2.toFixed() +
      "." +
      fps.avg3.toFixed() +
      "." +
      fps.avg4.toFixed() +
      "] (Cl. to res.)"
    );
  };
  return (
    <WIconContainer getTooltip={getTooltip}>
      <div>{`fps: ${game.fps.ms} ms`}</div>
    </WIconContainer>
  );
};

export default WFramerate;
