import clsx from "clsx";
import React from "react";

interface WProgressProps {
  current: React.ReactNode;
  maximum: React.ReactNode;
  className?: string;
}

const WProgress: React.FC<WProgressProps> = ({
  current,
  maximum,
  className,
}) => {
  return (
    <span className={clsx(className, "progressReadout")}>
      <span className="currentValue">{current}</span>
      <span className="maximumValue">{maximum}</span>
    </span>
  );
};

export default WProgress;
