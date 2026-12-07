// Unit tests for com.nuclearunicorn.game.ui.Spacer — a titled div rendered
// into a container, with a no-op update. Kept registered even though the
// game never instantiates it.
import { com } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";

describe("com.nuclearunicorn.game.ui.Spacer", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create");
  });

  afterEach(() => {
    restoreDojo();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.Spacer");
  });

  it("constructor stores the title", () => {
    const spacer = new com.nuclearunicorn.game.ui.Spacer("gap title");

    expect(spacer.title).toBe("gap title");
  });

  it("render creates a spacer div with the title into the container", () => {
    const spacer = new com.nuclearunicorn.game.ui.Spacer("gap title");
    const container = document.createElement("div");

    spacer.render(container);

    expect(container.children.length).toBe(1);
    const node = container.children[0];
    expect(node.tagName).toBe("DIV");
    expect(node.className).toBe("spacer");
    expect(node.innerHTML).toBe("gap title");
  });

  it("update is a safe no-op", () => {
    const spacer = new com.nuclearunicorn.game.ui.Spacer("gap");

    expect(() => spacer.update()).not.toThrow();
  });
});
