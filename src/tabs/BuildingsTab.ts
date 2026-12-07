import WBuildingsTab from "../components/buildings/WBuildingsTab";
import { Tab } from "../components/Tab";

export class BuildingsTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WBuildingsTab));
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.Buildings", BuildingsTab);
