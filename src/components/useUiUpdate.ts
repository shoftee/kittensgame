import * as React from "react";

/**
 * Re-render on every ui/update bus event, plus any additional topics. Classic
 * code mutates game state in place, so the mutation itself cannot trigger
 * React; components re-render from the mutated objects when the tick loop
 * publishes.
 *
 * Components whose own interactions mutate external state and need an
 * immediate re-render (before the next tick) bind the returned nudge;
 * subscription-only callers ignore it.
 *
 * Whole-tab components that stay mounted while their tab is hidden pass a
 * visibility predicate: the subscription skips re-renders while hidden, and
 * the first event after the tab becomes visible re-renders it (the publish
 * runs synchronously inside the same ui.update that shows the tab). The
 * predicate is applied to every subscribed topic.
 */
function useUiUpdate(
  isVisible?: () => boolean,
  ...extraTopics: string[]
): () => void {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  const isVisibleRef = React.useRef(isVisible);
  isVisibleRef.current = isVisible;

  const topicsRef = React.useRef(extraTopics);
  topicsRef.current = extraTopics;

  React.useEffect(() => {
    const shouldUpdate = () => {
      const check = isVisibleRef.current;
      if (check && !check()) {
        return false;
      }
      return true;
    };

    const handles = ["ui/update", ...topicsRef.current].map((topic) =>
      subscribe(topic, () => {
        if (shouldUpdate()) {
          forceUpdate();
        }
      }),
    );

    return () => {
      handles.forEach((handle) => unsubscribe(handle));
    };
  }, []);

  return forceUpdate;
}

export default useUiUpdate;
