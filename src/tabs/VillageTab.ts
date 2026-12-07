import WVillageTab from "../components/village/WVillageTab";
import { Tab } from "../components/Tab";

export class VillageTab extends Tab {
  render(container: HTMLElement): void {
    if (!this.reactRoot) {
      this.reactRoot = createRoot(container);
    }
    renderSync(this.reactRoot, $r(WVillageTab));
  }

  updateTab(): void {
    publish("ui/refreshTabNames", [this.game]);
  }

  evaluateLocks(): boolean {
    const game = this.game;
    return (
      game.bld.get("hut").on! > 0 ||
      game.resPool.get("kittens").unlocked ||
      game.resPool.get("zebras").unlocked ||
      game.time.getVSU("usedCryochambers").val! > 0
    );
  }

  getVillageTitle(): string {
    const kittens = this.game.village.getKittens();
    switch (true) {
      //you gotta be kitten me
      case kittens > 10000:
        return $I("village.tab.title.deities");
      case kittens > 5000:
        return $I("village.tab.title.elders");
      case kittens > 2000:
        return $I("village.tab.title.union");
      case kittens > 1500:
        return $I("village.tab.title.council");
      case kittens > 1200:
        return $I("village.tab.title.consortium");
      case kittens > 1000:
        return $I("village.tab.title.civilisation"); //all rights reserved, yada yada.
      case kittens > 900:
        return $I("village.tab.title.society");
      case kittens > 800:
        return $I("village.tab.title.reich");
      case kittens > 700:
        return $I("village.tab.title.federation");
      case kittens > 600:
        return $I("village.tab.title.hegemony");
      case kittens > 500:
        return $I("village.tab.title.dominion");
      case kittens > 400:
        return $I("village.tab.title.imperium");
      case kittens > 300:
        return $I("village.tab.title.empire");
      case kittens > 250:
        return $I("village.tab.title.megapolis");
      case kittens > 200:
        return $I("village.tab.title.metropolis");
      case kittens > 150:
        return $I("village.tab.title.city");
      case kittens > 100:
        return $I("village.tab.title.town");
      case kittens > 50:
        return $I("village.tab.title.smalltown");
      case kittens > 30:
        return $I("village.tab.title.settlement");
      case kittens > 15:
        return $I("village.tab.title.village");
      case kittens > 0:
        return $I("village.tab.title.smallvillage");
      default:
        return $I("village.tab.title.outpost");
    }
  }

  skillToText(value: number): string {
    switch (true) {
      case value < 100:
        return $I("village.skill.dabbling");
      case value < 500:
        return $I("village.skill.novice");
      case value < 1200:
        return $I("village.skill.adequate");
      case value < 2500:
        return $I("village.skill.competent");
      case value < 5000:
        return $I("village.skill.skilled");
      case value < 9000:
        return $I("village.skill.proficient");
      default:
        return $I("village.skill.master");
    }
  }

  /**
   * The census re-derives its listing from the game state on every UI update.
   */
  requestCensusRefresh(): void {}
}

registerClass("com.nuclearunicorn.game.ui.tab.Village", VillageTab);
