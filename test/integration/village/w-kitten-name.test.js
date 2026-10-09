// Unit tests for the WKittenName React function component
// (src/components/village/WKittenName.tsx). It used to hand callers an HTML
// string built by VillageManager#getStyledName; the markup it renders now, and
// the classes the themes hook onto (name / color-* / variety-*), are pinned
// here. The fractured pact swaps a kitten's real identity for a random shade,
// and the jsdom host counts as localhost so MAUSOLEUM_PACTS is on.
const WKittenName = require("@/src/components/village/WKittenName.tsx").default;
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sim = require("@/test/helpers/sim");

const Kitten = com.nuclearunicorn.game.village.Kitten;

function renderName(kitten) {
  return renderToStaticMarkup(React.createElement(WKittenName, { kitten }));
}

function classes(markup) {
  return /class="([^"]*)"/.exec(markup)[1].split(" ");
}

function text(markup) {
  return /<span[^>]*>(.*)<\/span>/.exec(markup)[1];
}

function kitten(overrides) {
  return {
    name: "Mittens",
    surname: "Whiskers",
    color: 0,
    variety: 0,
    ...overrides,
  };
}

let game;

beforeEach(() => {
  game = sim.makeGame();
});

describe("WKittenName", () => {
  it("renders the name and surname", () => {
    const markup = renderName(kitten());

    expect(classes(markup)).toEqual(["name", "color-none", "variety-none"]);
    expect(text(markup)).toBe("Mittens Whiskers");
  });

  it("maps the color and variety indexes onto their classes", () => {
    const markup = renderName(kitten({ color: 3, variety: 2 }));

    expect(classes(markup)).toEqual([
      "name",
      `color-${Kitten.colors[4].color}`,
      `variety-${Kitten.varieties[3].style}`,
    ]);
  });

  it("falls back to none for an unknown color or variety", () => {
    const markup = renderName(kitten({ color: 99, variety: 99 }));

    expect(classes(markup)).toEqual(["name", "color-none", "variety-none"]);
  });

  it("hides the kitten behind a shade while the fractured pact is on", () => {
    game.religion.getPact("fractured").val = 1;

    const shaded = kitten({ randTimer: 1, fakeName: "XxX" });
    const markup = renderName(shaded);

    expect(text(markup)).toBe("XxX");
    expect(markup).not.toContain("Mittens");
    expect(classes(markup)).toEqual(["name", "color-none", "variety-none"]);
  });

  it("keeps the shade while its timer runs down", () => {
    game.religion.getPact("fractured").val = 1;

    const shaded = kitten({ randTimer: 5, fakeName: "XxX" });

    renderName(shaded);

    expect(shaded.fakeName).toBe("XxX");
    expect(shaded.randTimer).toBe(4);
  });

  it("rolls a fresh shade once the timer expires", () => {
    game.religion.getPact("fractured").val = 1;

    const shaded = kitten({ randTimer: 0, fakeName: "XxX" });
    renderName(shaded);

    expect(shaded.fakeName).not.toBe("XxX");
    // Three generated names, 6..11 chars each, joined by a one-char separator.
    expect(shaded.fakeName.length).toBeGreaterThanOrEqual(13);
    expect(shaded.fakeName.length).toBeLessThanOrEqual(23);
    expect(shaded.randTimer).toBeGreaterThanOrEqual(10);
    expect(shaded.randTimer).toBeLessThanOrEqual(50);
  });

  it("shades the fur the kitten does not have", () => {
    game.religion.getPact("fractured").val = 1;

    const markup = renderName(
      kitten({
        randTimer: 3,
        color: 3,
        variety: 2,
        fakeColor: 0,
        fakeVariety: 0,
      }),
    );

    expect(classes(markup)).toEqual(["name", "color-none", "variety-none"]);
  });
});
