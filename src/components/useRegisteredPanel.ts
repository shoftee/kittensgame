import * as React from "react";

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
  const panelRef = React.useRef<Panel | null>(null);
  if (panelRef.current === null) {
    const panel: Panel = {
      collapsed: false,
      onToggle: () => {},
    };
    manager.registerPanel(title, panel);
    panelRef.current = panel;
  }
  return panelRef.current;
}

export default useRegisteredPanel;
