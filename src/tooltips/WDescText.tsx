import clsx from "clsx";
import * as React from "react";

interface WDescTextProps {
  description?: string;
  hasDetails?: boolean;
  hasPrices?: boolean;
}

const WDescText: React.FC<WDescTextProps> = ({
  description,
  hasDetails = false,
  hasPrices = false,
}) => (
  <div
    className={clsx(
      "desc",
      hasDetails ? "has-details" : "no-details",
      hasPrices && "has-prices",
    )}
    dangerouslySetInnerHTML={{ __html: description ?? "" }}
  />
);

export default WDescText;
