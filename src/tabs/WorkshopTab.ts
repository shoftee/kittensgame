import WWorkshopTab from "../components/workshop/WWorkshopTab";
import { Tab } from "../components/Tab";

export class WorkshopTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WWorkshopTab));
  }

  updateTab(): void {
    publish("ui/refreshTabNames", [this.game]);
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.Workshop", WorkshopTab);
