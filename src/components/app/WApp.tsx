import * as React from "react";
import { createPortal } from "react-dom";
import WCalendar from "./WCalendar";
import WLeftPanel from "../left-panel/WLeftPanel";
import WMidPanel from "./WMidPanel";
import WQueue from "./WQueue";
import WToolbar from "../toolbar/WToolbar";

interface WAppProps {
  game: GamePage;
}

declare global {
  interface Window {
    WApp: React.FC<WAppProps>;
  }
}

const requireSlot = (id: string): HTMLElement => {
  const slot = document.getElementById(id);
  if (!slot) {
    throw new Error(`missing mount point #${id}`);
  }
  return slot;
};

const WApp: React.FC<WAppProps> = ({ game }) => (
  <>
    {createPortal(<WCalendar />, requireSlot("calendarViewport"))}
    {createPortal(<WLeftPanel />, requireSlot("leftColumnViewport"))}
    {createPortal(<WMidPanel />, requireSlot("midColumnViewport"))}
    {game.getFeatureFlag("QUEUE") &&
      createPortal(<WQueue />, requireSlot("queueViewport"))}
    {createPortal(<WToolbar />, requireSlot("headerToolbar"))}
  </>
);

window.WApp = WApp;

export default WApp;
