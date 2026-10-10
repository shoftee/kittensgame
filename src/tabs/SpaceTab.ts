import WSpaceTab from "../components/space/WSpaceTab";
import { Tab } from "../components/Tab";

export class SpaceTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WSpaceTab));
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.SpaceTab", SpaceTab);
