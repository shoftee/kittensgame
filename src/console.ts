import { clone } from "./clone";

/**
 * Simple class from a right-sided console in the game UI
 *
 * TODO: all ui logic should be completely detached. Ideally game.msg should just post ("/msg") topic.
 */

interface ConsoleFilter {
  title: string;
  enabled: boolean;
  unlocked: boolean;
  defaultUnlocked?: boolean;
}

export class Console {
  // The shared filter catalog every Console instance clones its state from.
  static filters: Record<string, ConsoleFilter> = {
    astronomicalEvent: {
      title: $I("console.filter.astronomicalEvent"),
      enabled: true,
      unlocked: false,
    },
    hunt: {
      title: $I("console.filter.hunt"),
      enabled: true,
      unlocked: false,
    },
    trade: {
      title: $I("console.filter.trade"),
      enabled: true,
      unlocked: false,
    },
    craft: {
      title: $I("console.filter.craft"),
      enabled: true,
      unlocked: false,
    },
    workshopAutomation: {
      title: $I("console.filter.workshopAutomation"),
      enabled: true,
      unlocked: false,
    },
    meteor: {
      title: $I("console.filter.meteor"),
      enabled: true,
      unlocked: false,
    },
    ivoryMeteor: {
      title: $I("console.filter.ivoryMeteor"),
      enabled: true,
      unlocked: false,
    },
    unicornRift: {
      title: $I("console.filter.unicornRift"),
      enabled: true,
      unlocked: false,
    },
    unicornSacrifice: {
      title: $I("console.filter.unicornSacrifice"),
      enabled: true,
      unlocked: false,
    },
    alicornRift: {
      title: $I("console.filter.alicornRift"),
      enabled: true,
      unlocked: false,
    },
    alicornSacrifice: {
      title: $I("console.filter.alicornSacrifice"),
      enabled: true,
      unlocked: false,
    },
    alicornCorruption: {
      title: $I("console.filter.alicornCorruption"),
      enabled: true,
      unlocked: false,
    },
    tcShatter: {
      title: $I("console.filter.tcShatter"),
      enabled: true,
      unlocked: false,
    },
    tcRefine: {
      title: $I("console.filter.tcRefine"),
      enabled: true,
      unlocked: false,
    },
    faith: {
      title: $I("console.filter.faith"),
      enabled: true,
      unlocked: false,
    },
    elders: {
      title: $I("console.filter.elders"),
      enabled: true,
      unlocked: false,
    },
    blackcoin: {
      title: $I("console.filter.blackcoin"),
      enabled: true,
      unlocked: false,
    },
    festival: {
      title: $I("console.filter.festival"),
      enabled: true,
      unlocked: false,
    },
    undo: {
      title: $I("console.filter.undo"),
      enabled: true,
      unlocked: false,
    },
    explore: {
      title: $I("console.filter.explore"),
      enabled: true,
      unlocked: false,
    },
    combat: {
      title: $I("console.filter.combat"),
      enabled: true,
      unlocked: false,
    },
  };

  messages: ConsoleMessage[] = [];
  maxMessages = 40;
  messageIdCounter = 0;

  declare ui: UIManager;
  game: GamePage;
  filters: Record<string, ConsoleFilter>;

  constructor(game: GamePage) {
    this.game = game;
    this.filters = clone(Console.filters);
  }

  /**
   * Prints message in the console. Returns a DOM node for the last created message
   */
  msg(
    message: string,
    type?: string | null,
    tag?: string | null,

    noBullet?: boolean,
  ): ConsoleMessage | undefined {
    if (tag && this.filters[tag]) {
      const filter = this.filters[tag];

      if (!filter.unlocked) {
        filter.unlocked = true;
        this.ui.renderFilters();
      } else if (!filter.enabled) {
        return;
      }
    }

    const hasCalendarTech = this.game.science.get("calendar").researched;

    const logmsg: ConsoleMessage = {
      text: message,
      type: type,
      tag: tag,
      noBullet: noBullet,
      id: "consoleMessage_" + this.messageIdCounter++,
      hasCalendarTech: hasCalendarTech,
      year: hasCalendarTech ? this.game.calendar.year.toLocaleString() : null,
      seasonTitle: hasCalendarTech
        ? this.game.calendar.getCurSeasonTitle()
        : null,
      seasonTitleShorten: hasCalendarTech
        ? this.game.calendar.getCurSeasonTitleShorten()
        : null,
    };
    this.messages.push(logmsg);

    if (this.messages.length > this.maxMessages) {
      this.messages.shift();
    }

    this.ui.renderConsoleLog();

    this.ui.notifyLogEvent(logmsg);

    return logmsg;
  }

  clear(): void {
    this.messages = [];
    this.ui.renderConsoleLog();
  }

  // Sets a single filter to be not unlocked anymore
  lockFilter(filterName: string): void {
    const filter = this.filters[filterName];
    if (filter) {
      filter.unlocked = false;
      this.ui.renderFilters();
    } else {
      console.error("Error: Invalid filter name passed to lockFilter.");
    }
  }

  resetState(): void {
    for (const fId in this.filters) {
      const filter = this.filters[fId];
      filter.unlocked = filter.defaultUnlocked || false;
      filter.enabled = true;
    }
    // TODO: find usage and call ui.renderFilters
    this.ui.renderFilters();
  }

  save(saveData: SaveData): void {
    const saveFilters: Record<string, { unlocked: boolean; enabled: boolean }> =
      {};
    for (const fId in this.filters) {
      const filter = this.filters[fId];
      saveFilters[fId] = { unlocked: filter.unlocked, enabled: filter.enabled };
    }

    saveData.console = {
      filters: saveFilters,
    };
  }

  load(saveData: SaveData): void {
    if (saveData.console && saveData.console.filters) {
      for (const fId in saveData.console.filters) {
        const savedFilter = saveData.console.filters[fId];

        if (this.filters[fId]) {
          this.filters[fId].unlocked = savedFilter.unlocked;
          this.filters[fId].enabled = savedFilter.enabled;
        }
      }
    }
  }
}

registerClass("com.nuclearunicorn.game.log.Console", Console);
