import WAchievementsTab from "../components/achievements/WAchievementsTab";
import { Tab } from "../components/Tab";

export class AchTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WAchievementsTab));
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.AchTab", AchTab);
