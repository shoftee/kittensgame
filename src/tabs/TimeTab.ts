import { Tab } from "../components/Tab";

export class TimeTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WTimeTab));
  }
}

registerClass("classes.tab.TimeTab", TimeTab);
