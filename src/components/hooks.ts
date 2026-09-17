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
  const forceUpdate = useForceUpdate();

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

/**
 * Re-render the calling component on demand, with no event subscriptions.
 * For leaf components whose only refresh needs are their own click handlers:
 * the tick-driven re-render comes from the subscribing tab-level ancestor,
 * and this returns the immediate-feedback handle for the action path.
 */
function useForceUpdate(): () => void {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);
  return forceUpdate;
}

/**
 * Creates a value once per component mount and returns the same instance on
 * every re-render. The factory runs lazily on the first render — never at
 * import time — so per-mount singletons (button controllers, registered
 * panel adapters) stay tied to the component's lifetime.
 */
function usePerMount<T>(create: () => T): T {
  const [value] = React.useState(create);
  return value;
}

/**
 * usePerMount for button controllers: accepts any ButtonController subtype
 * and returns that subtype. Controllers must be per-mount singletons (the
 * classic view owns one for its lifetime) while models stay per-render —
 * WButton re-fetches them on every render.
 */
function useButtonController<
  T extends com.nuclearunicorn.game.ui.ButtonController,
>(create: () => T): T {
  return usePerMount(create);
}

/**
 * Creates the state adapter for one WPanel shell and registers it with the
 * owning tab manager. TabManager.registerPanel seeds manager.panelData if
 * absent, restores the persisted collapsed flag into the fresh adapter, and
 * hooks the adapter's onToggle so toggles mirror into panelData.
 *
 * Registration runs once per mount, mirroring how the classic panels
 * re-registered on every tab render: a remounted tab therefore restores its
 * collapse state from the manager. Toggles must go through the returned
 * adapter (set collapsed, then call onToggle) — never through
 * manager.panelData, whose entries carry no onToggle hook.
 */
function useRegisteredPanel(manager: TabManager, title: string): Panel {
  return usePerMount(() => {
    const panel: Panel = {
      collapsed: false,
      onToggle: () => {},
    };
    manager.registerPanel(title, panel);
    return panel;
  });
}

export {
  useButtonController,
  useForceUpdate,
  usePerMount,
  useRegisteredPanel,
  useUiUpdate,
};
