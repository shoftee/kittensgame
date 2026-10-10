import WReligionTab from "../components/religion/WReligionTab";
import { Tab } from "../components/Tab";

export class ReligionTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WReligionTab));
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.ReligionTab", ReligionTab);
