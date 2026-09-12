declare module "create-react-class" {
  import * as React from "react";
  interface Spec {
    getInitialState?: () => Record<string, unknown>;
    getDefaultProps?: () => Record<string, unknown>;
    componentDidMount?: () => void;
    componentWillMount?: () => void;
    componentWillUnmount?: () => void;
    [key: string]: unknown;
  }
  type Factory = (
    spec: Spec,
  ) => React.ComponentClass<Record<string, unknown>, Record<string, unknown>>;
  const createClass: Factory;
  export = createClass;
}
