import * as React from "react";

interface WButtonLabelProps {
  text?: string;
}

/** The ellipsised title line shared by every building-style button label. */
const WButtonLabel: React.FC<WButtonLabelProps> = ({ text }) => (
  <div className="label">
    <span className="label-content">{text}</span>
  </div>
);

export default WButtonLabel;
