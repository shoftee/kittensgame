import { Tab } from "../components/Tab";

export class StatsTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WStatsTab, { game: this.game }));
  }
}

registerClass("classes.tab.StatsTab", StatsTab);
