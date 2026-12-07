import WTradeTab from "../components/trade/WTradeTab";
import { Tab } from "../components/Tab";

export class DiplomacyTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WTradeTab));
  }

  updateTab(): void {
    publish("ui/refreshTabNames", [this.game]);
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.Diplomacy", DiplomacyTab);
