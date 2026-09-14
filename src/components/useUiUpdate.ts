import * as React from "react";

/**
 * Re-render on every ui/update bus event. Classic code mutates game state in
 * place, so the mutation itself cannot trigger React; components re-render
 * from the mutated objects when the tick loop publishes.
 *
 * Components whose own interactions mutate external state and need an
 * immediate re-render (before the next tick) bind the returned nudge;
 * subscription-only callers ignore it.
 */
function useUiUpdate(): () => void {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  return forceUpdate;
}

export default useUiUpdate;
