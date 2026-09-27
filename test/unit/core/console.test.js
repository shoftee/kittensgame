// Unit tests for com.nuclearunicorn.game.log.Console — the right-side message
// log: per-tag filter unlock/enable state, the 40-message ring, and the
// save/load/reset round-trip of the filter state.
import { com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";

const Console = com.nuclearunicorn.game.log.Console;

function consoleHarness({ calendarResearched = true } = {}) {
  const game = {
    science: {
      get: jest.fn((id) => ({
        researched: id === "calendar" ? calendarResearched : false,
      })),
    },
    calendar: {
      year: 104,
      getCurSeasonTitle: jest.fn(() => "Winter"),
      getCurSeasonTitleShorten: jest.fn(() => "Wi"),
    },
  };
  const ui = {
    renderFilters: jest.fn(),
    renderConsoleLog: jest.fn(),
    notifyLogEvent: jest.fn(),
  };
  const sut = new Console(game);
  sut.ui = ui;
  return { sut, game, ui };
}

describe("com.nuclearunicorn.game.log.Console", () => {
  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.log.Console");
  });

  it("the shared filter catalog lives on the class with every known tag", () => {
    const expected = {
      astronomicalEvent: "$console.filter.astronomicalEvent$",
      hunt: "$console.filter.hunt$",
      trade: "$console.filter.trade$",
      craft: "$console.filter.craft$",
      workshopAutomation: "$console.filter.workshopAutomation$",
      meteor: "$console.filter.meteor$",
      ivoryMeteor: "$console.filter.ivoryMeteor$",
      unicornRift: "$console.filter.unicornRift$",
      unicornSacrifice: "$console.filter.unicornSacrifice$",
      alicornRift: "$console.filter.alicornRift$",
      alicornSacrifice: "$console.filter.alicornSacrifice$",
      alicornCorruption: "$console.filter.alicornCorruption$",
      tcShatter: "$console.filter.tcShatter$",
      tcRefine: "$console.filter.tcRefine$",
      faith: "$console.filter.faith$",
      elders: "$console.filter.elders$",
      blackcoin: "$console.filter.blackcoin$",
      festival: "$console.filter.festival$",
      undo: "$console.filter.undo$",
      explore: "$console.filter.explore$",
      combat: "$console.filter.combat$",
    };

    expect(Object.keys(Console.filters).sort()).toEqual(
      Object.keys(expected).sort(),
    );
    for (const [tag, title] of Object.entries(expected)) {
      expect(Console.filters[tag]).toEqual({
        title,
        enabled: true,
        unlocked: false,
      });
    }
  });

  it("constructor copies the shared catalog so instances start fresh", () => {
    const first = consoleHarness();
    first.sut.filters.hunt.unlocked = true;

    const second = consoleHarness();

    expect(second.sut.filters.hunt.unlocked).toBe(false);
    // the class-level template is untouched by instance mutations
    expect(Console.filters.hunt.unlocked).toBe(false);
    expect(first.sut.messages).toEqual([]);
  });

  describe("msg", () => {
    it("appends the message and returns it with a unique id", () => {
      const { sut } = consoleHarness();

      const first = sut.msg("kittens are cute");
      const second = sut.msg("a second message");

      expect(sut.messages).toEqual([first, second]);
      expect(first.id).toBe("consoleMessage_0");
      expect(second.id).toBe("consoleMessage_1");
      expect(first.text).toBe("kittens are cute");
    });

    it("stamps calendar year and season when the calendar tech is researched", () => {
      const { sut } = consoleHarness();

      const logmsg = sut.msg("hello");

      expect(logmsg.hasCalendarTech).toBe(true);
      expect(logmsg.year).toBe("104");
      expect(logmsg.seasonTitle).toBe("Winter");
      expect(logmsg.seasonTitleShorten).toBe("Wi");
    });

    it("leaves year and season null before the calendar tech", () => {
      const { sut } = consoleHarness({ calendarResearched: false });

      const logmsg = sut.msg("hello");

      expect(logmsg.hasCalendarTech).toBe(false);
      expect(logmsg.year).toBeNull();
      expect(logmsg.seasonTitle).toBeNull();
      expect(logmsg.seasonTitleShorten).toBeNull();
    });

    it("keeps at most maxMessages entries, dropping the oldest", () => {
      const { sut } = consoleHarness();

      for (let i = 0; i < sut.maxMessages + 5; i++) {
        sut.msg(`message ${i}`);
      }

      expect(sut.messages.length).toBe(sut.maxMessages);
      expect(sut.messages[0].text).toBe("message 5");
      expect(sut.messages[sut.messages.length - 1].text).toBe(
        `message ${sut.maxMessages + 4}`,
      );
    });

    it("the first tagged message unlocks its filter and rerenders the filter list", () => {
      const { sut, ui } = consoleHarness();

      const logmsg = sut.msg("a hunt!", "info", "hunt");

      expect(logmsg).toBeDefined();
      expect(sut.filters.hunt.unlocked).toBe(true);
      expect(ui.renderFilters).toHaveBeenCalledTimes(1);
      expect(sut.messages.length).toBe(1);
    });

    it("tagged messages are suppressed while their filter is disabled", () => {
      const { sut, ui } = consoleHarness();

      sut.msg("unlock", "info", "hunt"); // unlocks and renders
      sut.filters.hunt.enabled = false;
      ui.renderFilters.mockClear();
      ui.renderConsoleLog.mockClear();

      const suppressed = sut.msg("hidden hunt", "info", "hunt");

      expect(suppressed).toBeUndefined();
      expect(sut.messages.length).toBe(1);
      expect(ui.renderConsoleLog).not.toHaveBeenCalled();
    });

    it("an unknown tag is ignored rather than unlocking anything", () => {
      const { sut, ui } = consoleHarness();

      sut.msg("mystery", "info", "no-such-tag");

      expect(ui.renderFilters).not.toHaveBeenCalled();
      expect(sut.messages.length).toBe(1);
    });

    it("rerenders the log and notifies the ui for every printed message", () => {
      const { sut, ui } = consoleHarness();

      const logmsg = sut.msg("visible");

      expect(ui.renderConsoleLog).toHaveBeenCalledTimes(1);
      expect(ui.notifyLogEvent).toHaveBeenCalledWith(logmsg);
    });
  });

  describe("clear", () => {
    it("empties the log and rerenders", () => {
      const { sut, ui } = consoleHarness();
      sut.msg("one");
      sut.msg("two");
      ui.renderConsoleLog.mockClear();

      sut.clear();

      expect(sut.messages).toEqual([]);
      expect(ui.renderConsoleLog).toHaveBeenCalledTimes(1);
    });
  });

  describe("lockFilter", () => {
    it("locks the named filter and rerenders the filter list", () => {
      const { sut, ui } = consoleHarness();

      sut.lockFilter("trade");

      expect(sut.filters.trade.unlocked).toBe(false);
      expect(ui.renderFilters).toHaveBeenCalledTimes(1);
    });

    it("reports invalid filter names on the console", () => {
      const { sut } = consoleHarness();
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      sut.lockFilter("bogus");

      expect(errorSpy).toHaveBeenCalledWith(
        "Error: Invalid filter name passed to lockFilter.",
      );
      errorSpy.mockRestore();
    });
  });

  describe("resetState", () => {
    it("re-enables every filter and resets unlocks to their default", () => {
      const { sut, ui } = consoleHarness();
      sut.msg("unlock hunt", "info", "hunt");
      sut.filters.hunt.enabled = false;
      sut.filters.undo.unlocked = true;
      sut.filters.undo.defaultUnlocked = true;
      ui.renderFilters.mockClear();

      sut.resetState();

      expect(sut.filters.hunt.unlocked).toBe(false);
      expect(sut.filters.hunt.enabled).toBe(true);
      // defaultUnlocked=true survives the reset
      expect(sut.filters.undo.unlocked).toBe(true);
      expect(ui.renderFilters).toHaveBeenCalledTimes(1);
    });
  });

  describe("save and load", () => {
    it("writes the filter state into saveData.console", () => {
      const { sut } = consoleHarness();
      sut.msg("unlock", "info", "hunt");
      sut.filters.hunt.enabled = false;
      const saveData = {};

      sut.save(saveData);

      expect(saveData.console.filters.hunt).toEqual({
        unlocked: true,
        enabled: false,
      });
      // untagged filters save their defaults
      expect(saveData.console.filters.trade).toEqual({
        unlocked: false,
        enabled: true,
      });
    });

    it("restores filter state saved by save()", () => {
      const { sut } = consoleHarness();
      const saveData = {};
      sut.msg("unlock", "info", "hunt");
      sut.filters.hunt.enabled = false;
      sut.save(saveData);

      const fresh = consoleHarness().sut;
      fresh.load(saveData);

      expect(fresh.filters.hunt).toEqual({
        title: fresh.filters.hunt.title,
        unlocked: true,
        enabled: false,
      });
      expect(fresh.filters.trade.unlocked).toBe(false);
    });

    it("ignores saved filters that no longer exist", () => {
      const { sut } = consoleHarness();

      sut.load({ console: { filters: { retiredTag: { unlocked: true } } } });

      expect(sut.filters.retiredTag).toBeUndefined();
      expect(sut.filters.hunt.unlocked).toBe(false);
    });

    it("tolerates save data without a console section", () => {
      const { sut } = consoleHarness();

      expect(() => sut.load({})).not.toThrow();
      expect(() => sut.load({ console: {} })).not.toThrow();
    });
  });
});
