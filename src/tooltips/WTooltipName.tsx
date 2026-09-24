import * as React from "react";

interface WTooltipNameProps {
  name?: string;
}

const WTooltipName: React.FC<WTooltipNameProps> = ({ name }) =>
  name ? (
    <div
      className="tooltip-divider"
      dangerouslySetInnerHTML={{ __html: name }}
    />
  ) : null;

export default WTooltipName;
