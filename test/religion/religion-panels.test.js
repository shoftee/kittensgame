// Unit tests for classes.ui.PactsPanel and classes.ui.CryptotheologyPanel.
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";

describe("classes.ui.PactsPanel", () => {
  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.PactsPanel");
  });

  it("inherits from com.nuclearunicorn.game.ui.Panel", () => {
    expect(new classes.ui.PactsPanel("Pacts")).toBeInstanceOf(
      com.nuclearunicorn.game.ui.Panel,
    );
  });

  it("registers itself with the tab manager", () => {
    const tabManager = { registerPanel: jest.fn() };
    const panel = new classes.ui.PactsPanel("Pacts", tabManager);

    expect(tabManager.registerPanel).toHaveBeenCalledWith("Pacts", panel);
  });

  it("is hidden by default", () => {
    expect(new classes.ui.PactsPanel("Pacts").visible).toBe(false);
  });
});

describe("classes.ui.CryptotheologyPanel", () => {
  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.CryptotheologyPanel");
  });

  it("inherits from com.nuclearunicorn.game.ui.Panel", () => {
    expect(new classes.ui.CryptotheologyPanel("Cryptotheology")).toBeInstanceOf(
      com.nuclearunicorn.game.ui.Panel,
    );
  });

  it("is hidden by default", () => {
    expect(new classes.ui.CryptotheologyPanel("Cryptotheology").visible).toBe(
      false,
    );
  });
});
