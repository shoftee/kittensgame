import WScienceTab from "../components/science/WScienceTab";
import { Tab } from "../components/Tab";

export class ScienceTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WScienceTab));
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.Science", ScienceTab);
