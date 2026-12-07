import clsx from "clsx";
import * as React from "react";

export const WPriceLine: React.FC<{
  price: PriceLineModel;
  indent?: number;
}> = ({ price, indent = 0 }) => (
  <React.Fragment>
    <div className="price-block" style={{ overflow: "hidden" }}>
      <span
        className={clsx(indent && "rawRes")}
        style={{ float: "left", paddingRight: "10px" }}
      >
        {"\xa0".repeat(3 * indent)}
        {price.title}
      </span>
      <span
        className={clsx(!price.hasResources && "noRes")}
        style={{ float: "right" }}
      >
        {price.displayValue}
      </span>
    </div>
    {price.children
      ? price.children.map((child, i) => (
          <WPriceLine key={i} price={child} indent={indent + 1} />
        ))
      : null}
  </React.Fragment>
);

export default WPriceLine;
