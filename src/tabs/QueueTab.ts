import { Tab } from "../components/Tab";

export class QueueTab extends Tab {
  update(): void {
    this.updateTab();
  }

  updateTab(): void {
    this.tabName = $I("tab.name.queue");
    const queueManager = this.game.time.queue;

    this.tabName += "(" + queueManager.queueLength() + ")";

    publish("ui/refreshTabNames", [this.game]);
  }
}

registerClass("classes.tab.QueueTab", QueueTab);
