import WChallengesTab from "../components/challenges/WChallengesTab";
import { Tab } from "../components/Tab";

export class ChallengesTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WChallengesTab));
  }
}

registerClass("classes.tab.ChallengesTab", ChallengesTab);
