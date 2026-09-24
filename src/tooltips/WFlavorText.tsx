import * as React from "react";

interface WFlavorTextProps {
  flavor?: string;
}

const WFlavorText: React.FC<WFlavorTextProps> = ({ flavor }) =>
  flavor && flavor != "" ? (
    <div className="flavor" dangerouslySetInnerHTML={{ __html: flavor }} />
  ) : null;

export default WFlavorText;
