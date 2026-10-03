// Unit tests for the WResourceRow React function component (src/components/left-panel/
// WResourceRow.tsx). The component renders through react-dom/server against
// the real jest game bootstrapped in setup.js; assertions are on the DOM
// structure (classes, cell text, title attributes) the e2e suite checks. The
// tooltip-attach tests use a client root so effects actually run.
const WResourceRow =
  require("@/src/components/left-panel/WResourceRow.tsx").default;
const React = require("react");
const { act } = require("react");
const { createRoot } = require("react-dom/client");
const { renderToStaticMarkup } = require("react-dom/server");
const sim = require("@/test/helpers/sim");

function renderRow(resource, overrides) {
  const props = {
    resource: resource,
    isEditMode: false,
    isHighlighted: false,
    showHiddenResources: false,
    isTemporalParadox: false,
    ...overrides,
  };
  return renderToStaticMarkup(React.createElement(WResourceRow, props));
}

function doc(markup) {
  document.body.innerHTML = markup;
  return document.body;
}

function makeResource(name, overrides) {
  return {
    name: name,
    title: name,
    visible: true,
    unlocked: true,
    maxValue: 0,
    value: 10,
    type: "common",
    ...overrides,
  };
}

const amountCell = (body) => body.querySelector(".resAmount");
const maxCell = (body) => body.querySelector(".maxRes");
const perTickCell = (body) => body.querySelector(".resPerTick");
const weatherCell = (body) => body.querySelectorAll('[role="gridcell"]')[4];
const rowEl = (body) => body.querySelector('[role="row"]');
const nameCell = (body) => body.querySelector(".resource-name");

beforeEach(() => {
  sim.makeGame();
  global.game.resPool.showHiddenResources = false;
  global.game.opts.usePerSecondValues = true;
  global.game.opts.usePercentageResourceValues = false;
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("WResourceRow (unit)", () => {
  describe("main-table gate", () => {
    it("renders nothing for an invisible resource", () => {
      const markup = renderRow(makeResource("catnip", { visible: false }));
      expect(markup).toBe("");
    });

    it("renders nothing for an unlocked-but-hidden resource outside edit mode", () => {
      const markup = renderRow(makeResource("catnip", { isHidden: true }));
      expect(markup).toBe("");
    });

    it("renders a hidden resource in edit mode", () => {
      const body = doc(
        renderRow(makeResource("catnip", { isHidden: true }), {
          isEditMode: true,
        }),
      );
      expect(rowEl(body)).not.toBeNull();
      expect(rowEl(body).querySelector("input[type=checkbox]")).not.toBeNull();
      expect(rowEl(body).querySelector("input").checked).toBe(false);
    });

    it("renders an invisible resource when showHiddenResources is on", () => {
      const markup = renderRow(makeResource("catnip", { visible: false }), {
        showHiddenResources: true,
        isEditMode: true,
      });
      expect(markup).not.toBe("");
    });

    it("renders a pseudo resource that has no row in the resource pool", () => {
      global.game.religion.faith = 10;
      const worship = global.game.resPool
        .getPseudoResources()
        .find((res) => res.name === "worship");
      expect(worship.value).toBe(10);
      expect(global.game.resPool.get("worship")).toBeUndefined();

      const markup = renderRow(worship, { showHiddenResources: true });

      expect(markup).not.toBe("");
    });

    it("renders a locked kittens row because it has a maxValue", () => {
      const markup = renderRow(
        makeResource("kittens", { unlocked: false, maxValue: 5 }),
      );
      expect(markup).not.toBe("");
    });

    it("renders nothing for a locked resource with no cap", () => {
      const markup = renderRow(makeResource("catnip", { unlocked: false }));
      expect(markup).toBe("");
    });
  });

  describe("amount and max cells", () => {
    it("shows the value and the /cap in the max cell", () => {
      const body = doc(
        renderRow(makeResource("catnip", { maxValue: 1000, value: 123 })),
      );
      expect(amountCell(body).textContent).toContain("123");
      expect(maxCell(body).textContent).toBe("/1000");
    });

    it("leaves the max cell empty for an uncapped resource", () => {
      const body = doc(renderRow(makeResource("catnip", { maxValue: 0 })));
      expect(maxCell(body).textContent).toBe("");
    });

    it("flags resLimitWarn between 75% and 95% of the cap", () => {
      const body = doc(
        renderRow(makeResource("catnip", { maxValue: 100, value: 80 })),
      );
      expect(amountCell(body).className).toContain("resLimitWarn");
      expect(amountCell(body).className).not.toContain("resLimitNotice");
    });

    it("flags resLimitNotice above 95% of the cap", () => {
      const body = doc(
        renderRow(makeResource("catnip", { maxValue: 100, value: 96 })),
      );
      expect(amountCell(body).className).toContain("resLimitNotice");
    });

    it("never flags limit classes on an uncapped resource", () => {
      const body = doc(
        renderRow(makeResource("catnip", { maxValue: 0, value: 1e9 })),
      );
      expect(amountCell(body).className).not.toContain("resLimit");
    });
  });

  describe("per-tick cell", () => {
    it("shows the per-second value with the unit.s postfix when the option is on", () => {
      global.game.opts.usePerSecondValues = true;
      jest
        .spyOn(global.game, "getResourcePerTick")
        .mockImplementation((name, withConversion) => (withConversion ? 5 : 5));

      const body = doc(renderRow(makeResource("catnip")));
      expect(perTickCell(body).textContent).toContain("/$unit.s$");
    });

    it("shows the raw per-tick value without the unit postfix when the option is off", () => {
      global.game.opts.usePerSecondValues = false;
      jest
        .spyOn(global.game, "getResourcePerTick")
        .mockImplementation((name, withConversion) => (withConversion ? 5 : 5));

      const body = doc(renderRow(makeResource("catnip")));
      expect(perTickCell(body).textContent).not.toContain("$unit");
      expect(perTickCell(body).textContent).not.toBe("");
    });

    it("converts to the percentage postfix when the option is on and the resource is capped", () => {
      global.game.opts.usePerSecondValues = true;
      global.game.opts.usePercentageResourceValues = true;
      jest.spyOn(global.game, "getResourcePerTick").mockReturnValue(5);

      const body = doc(renderRow(makeResource("catnip", { maxValue: 200 })));
      expect(perTickCell(body).textContent).toContain("%/$unit.s$");
    });

    it("keeps the plain postfix for an uncapped resource even with the percentage option", () => {
      global.game.opts.usePercentageResourceValues = true;
      jest
        .spyOn(global.game, "getResourcePerTick")
        .mockImplementation((name, withConversion) => (withConversion ? 5 : 5));

      const body = doc(renderRow(makeResource("catnip", { maxValue: 0 })));
      expect(perTickCell(body).textContent).toContain("/$unit.s$");
      expect(perTickCell(body).textContent).not.toContain("%");
    });

    it("shows the per-day value for calculatePerDay resources without production", () => {
      jest.spyOn(global.game, "getResourcePerTick").mockReturnValue(0);
      jest
        .spyOn(global.game, "getResourcePerTickConvertion")
        .mockReturnValue(0);
      jest.spyOn(global.game, "getResourcePerDay").mockReturnValue(42);

      const body = doc(
        renderRow(makeResource("catnip", { calculatePerDay: true })),
      );
      expect(perTickCell(body).textContent).toContain("42");
      expect(perTickCell(body).textContent).toContain("/$unit.d$");
    });

    it("shows the per-year value for calculateOnYear resources", () => {
      jest.spyOn(global.game, "getResourcePerTick").mockReturnValue(0);
      jest
        .spyOn(global.game, "getResourcePerTickConvertion")
        .mockReturnValue(0);
      jest.spyOn(global.game, "getResourceOnYearProduction").mockReturnValue(7);

      const body = doc(
        renderRow(makeResource("catnip", { calculateOnYear: true })),
      );
      expect(perTickCell(body).textContent).toContain("7");
      expect(perTickCell(body).textContent).toContain("/$unit.y$");
    });

    it("renders ??? for a temporal paradox row", () => {
      const body = doc(
        renderRow(makeResource("catnip"), {
          isTemporalParadox: true,
        }),
      );
      expect(perTickCell(body).textContent).toBe("???");
    });
  });

  describe("weather modifier cell", () => {
    it("shows a positive percentage and the positive-weather class", () => {
      jest.spyOn(global.game, "getResourcePerTick").mockReturnValue(5);
      jest.spyOn(global.game.calendar, "getWeatherMod").mockReturnValue(1.5);
      const modifiers = global.game.calendar.getCurSeason().modifiers;
      const savedCatnipMod = modifiers.catnip;
      modifiers.catnip = 1.5;

      const body = doc(renderRow(makeResource("catnip")));
      expect(weatherCell(body).textContent).toBe("[+50%]");
      expect(weatherCell(body).className).toContain("positive-weather");
      modifiers.catnip = savedCatnipMod;
    });

    it("shows a negative percentage and the negative-weather class", () => {
      jest.spyOn(global.game, "getResourcePerTick").mockReturnValue(5);
      jest.spyOn(global.game.calendar, "getWeatherMod").mockReturnValue(0.5);
      const modifiers = global.game.calendar.getCurSeason().modifiers;
      const savedCatnipMod = modifiers.catnip;
      modifiers.catnip = 1.5;

      const body = doc(renderRow(makeResource("catnip")));
      expect(weatherCell(body).textContent).toBe("[-50%]");
      expect(weatherCell(body).className).toContain("negative-weather");
      modifiers.catnip = savedCatnipMod;
    });

    it("renders no weather value for a resource without a season modifier", () => {
      jest.spyOn(global.game, "getResourcePerTick").mockReturnValue(5);

      const body = doc(renderRow(makeResource("wood")));
      expect(weatherCell(body).textContent).toBe("");
      expect(weatherCell(body).className).not.toContain("weather");
    });

    it("renders no weather value when the resource has no production", () => {
      jest.spyOn(global.game, "getResourcePerTick").mockReturnValue(0);

      const body = doc(renderRow(makeResource("catnip")));
      expect(weatherCell(body).textContent).toBe("");
    });
  });

  describe("row classes", () => {
    it("marks the row with resource_<name>", () => {
      const body = doc(renderRow(makeResource("catnip")));
      expect(rowEl(body).className).toContain("resource_catnip");
    });

    it("adds highlited when the row is a requirement", () => {
      const body = doc(
        renderRow(makeResource("catnip"), { isHighlighted: true }),
      );
      expect(rowEl(body).className).toContain("highlited");
    });

    it("omits highlited for ordinary rows", () => {
      const body = doc(renderRow(makeResource("catnip")));
      expect(rowEl(body).className).not.toContain("highlited");
    });

    it("adds resLeaderBonus when the leader's job produces the resource", () => {
      const savedLeader = global.game.village.leader;
      global.game.village.leader = { job: "farmer" };
      // getJob returns the real farmer job whose modifiers include catnip.

      const body = doc(renderRow(makeResource("catnip")));
      expect(rowEl(body).className).toContain("resLeaderBonus");
      global.game.village.leader = savedLeader;
    });

    it("omits resLeaderBonus when the leader's job does not produce the resource", () => {
      const savedLeader = global.game.village.leader;
      global.game.village.leader = { job: "woodcutter" };

      const body = doc(renderRow(makeResource("minerals")));
      expect(rowEl(body).className).not.toContain("resLeaderBonus");
      global.game.village.leader = savedLeader;
    });
  });

  describe("easter eggs", () => {
    const cases = [
      [420, "blaze"],
      [666, "hail"],
      [777, "pray"],
      [7777, "pray"],
      [1337, "leet"],
      [888, "lucky"],
      [8888, "lucky"],
      [42, "cosmic"],
      [69, "nice"],
      [404, "notfound"],
    ];
    cases.forEach(([value, css]) => {
      it(`amount ${value} gets the ${css} class`, () => {
        const body = doc(renderRow(makeResource("catnip", { value: value })));
        expect(amountCell(body).className).toContain(css);
      });
    });

    it("ordinary values get no special class", () => {
      const body = doc(renderRow(makeResource("catnip", { value: 100 })));
      expect(amountCell(body).className).toBe("res-cell resAmount");
    });
  });

  describe("name cell", () => {
    it("colors uncommon resources Coral", () => {
      const body = doc(renderRow(makeResource("spice", { type: "uncommon" })));
      expect(nameCell(body).getAttribute("style")).toContain("Coral");
    });

    it("colors rare resources orange with a glow", () => {
      const body = doc(renderRow(makeResource("tears", { type: "rare" })));
      const style = nameCell(body).getAttribute("style");
      expect(style).toContain("orange");
      expect(style).toContain("text-shadow");
    });

    it("prefers res.color over the type color", () => {
      const body = doc(
        renderRow(makeResource("tears", { type: "rare", color: "#123456" })),
      );
      expect(nameCell(body).getAttribute("style")).toContain("#123456");
    });

    it("shows the title over the name", () => {
      const body = doc(renderRow(makeResource("catnip", { title: "Catnip" })));
      expect(nameCell(body).textContent).toBe("Catnip");
    });
  });

  describe("per-tick tooltip attach", () => {
    async function mountRow(resource) {
      const props = {
        resource: resource,
        isEditMode: false,
        isHighlighted: false,
        showHiddenResources: false,
        isTemporalParadox: false,
      };
      const container = document.createElement("div");
      document.body.appendChild(container);
      const root = createRoot(container);
      await act(async () => {
        root.render(React.createElement(WResourceRow, props));
      });
      return {
        container: container,
        rerender: async () => {
          await act(async () => {
            root.render(React.createElement(WResourceRow, props));
          });
        },
        unmount: async () => {
          await act(async () => {
            root.unmount();
          });
          container.remove();
        },
      };
    }

    it("attaches the tooltip when the row becomes visible after mount", async () => {
      const attachSpy = jest
        .spyOn(global.game, "attachResourceTooltip")
        .mockImplementation(() => {});
      const res = makeResource("catnip", { visible: false });
      const row = await mountRow(res);

      expect(attachSpy).not.toHaveBeenCalled();

      res.visible = true;
      await row.rerender();
      expect(attachSpy).toHaveBeenCalledTimes(1);

      await row.rerender();
      expect(attachSpy).toHaveBeenCalledTimes(1);

      await row.unmount();
    });

    it("attaches to a fresh cell after the row reappears", async () => {
      const attachSpy = jest
        .spyOn(global.game, "attachResourceTooltip")
        .mockImplementation(() => {});
      const res = makeResource("catnip");
      const row = await mountRow(res);

      expect(attachSpy).toHaveBeenCalledTimes(1);
      const firstCell = row.container.querySelector(".resPerTick");

      res.visible = false;
      await row.rerender();
      res.visible = true;
      await row.rerender();

      expect(attachSpy).toHaveBeenCalledTimes(2);
      expect(row.container.querySelector(".resPerTick")).not.toBe(firstCell);

      await row.unmount();
    });
  });
});
