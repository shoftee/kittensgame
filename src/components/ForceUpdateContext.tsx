import * as React from "react";

const ForceUpdateContext = React.createContext<(() => void) | null>(null);

interface ForceUpdateProviderProps {
  forceUpdate: () => void;
  children: React.ReactNode;
}

const ForceUpdateProvider: React.FC<ForceUpdateProviderProps> = ({
  forceUpdate,
  children,
}) => (
  <ForceUpdateContext.Provider value={forceUpdate}>
    {children}
  </ForceUpdateContext.Provider>
);

function useContextForceUpdate(): () => void {
  const forceUpdate = React.useContext(ForceUpdateContext);
  if (!forceUpdate) {
    throw new Error(
      "useContextForceUpdate must be used within a ForceUpdateProvider",
    );
  }
  return forceUpdate;
}

export { ForceUpdateProvider, useContextForceUpdate };
