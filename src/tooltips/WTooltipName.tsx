import * as React from "react";

interface WTooltipNameProps {
  name?: React.ReactNode;
}

const WTooltipName: React.FC<WTooltipNameProps> = ({ name }) =>
  name ? <div className="tooltip-divider">{name}</div> : null;

export default WTooltipName;
