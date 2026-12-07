const React = require("react");
const { act } = require("react");
const { createRoot } = require("react-dom/client");

const WPolicyButton =
  require("@/src/components/science/WPolicyButton.tsx").default;
const {
  ForceUpdateProvider,
} = require("@/src/components/ForceUpdateContext.tsx");
const {
  PolicyBtnController,
} = require("@/src/components/science/PolicyBtnController.tsx");
const { createFakeGame } = require("@/test/helpers/fake-game");
const { stubDojoDeferred } = require("@/test/helpers/dojo");

function policyMetadata(overrides = {}) {
  return {
    name: "testPolicy",
    label: "Test Policy",
    unlocked: true,
    researched: false,
    blocked: false,
    prices: [{ name: "culture", val: 100 }],
    blocks: [],
    effects: {},
    ...overrides,
  };
}

function makeGame(metadata) {
  const game = createFakeGame({
    getEffect: jest.fn(() => 0),
    isReadOnly: jest.fn(() => false),
    science: {
      get: jest.fn(() => ({ researched: true })),
      getPolicy: jest.fn(() => metadata),
      policyToggleResearched: false,
      policyToggleBlocked: false,
    },
  });
  game.opts.noConfirm = false;
  game.ui = {
    attachTooltip: jest.fn(),
    detachTooltip: jest.fn(),
    confirm: jest.fn(),
  };
  return game;
}

describe("WPolicyButton", () => {
  let container;
  let root;
  let forceUpdate;
  let restoreDeferred;
  let metadata;

  function mount(game, controller) {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    forceUpdate = jest.fn();
    act(() => {
      root.render(
        React.createElement(
          ForceUpdateProvider,
          { forceUpdate },
          React.createElement(WPolicyButton, {
            id: "testPolicy",
            controller,
          }),
        ),
      );
    });
    return container.querySelector(".btn");
  }

  function click(button) {
    act(() => {
      button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
  }

  beforeEach(() => {
    metadata = policyMetadata();
    global.game = makeGame(metadata);
    restoreDeferred = stubDojoDeferred();
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    restoreDeferred();
    delete global.game;
  });

  it("repaints when the policy is bought without a confirmation", () => {
    global.game.opts.noConfirm = true;
    const controller = new PolicyBtnController(global.game);
    const button = mount(global.game, controller);

    click(button);

    expect(metadata.researched).toBe(true);
    expect(forceUpdate).toHaveBeenCalledTimes(1);
  });

  it("repaints only once the player accepts the deferred confirmation", () => {
    const controller = new PolicyBtnController(global.game);
    let accept;
    global.game.ui.confirm = jest.fn((title, message, onAccept) => {
      accept = onAccept;
    });
    const button = mount(global.game, controller);

    click(button);

    expect(metadata.researched).toBe(false);
    expect(forceUpdate).not.toHaveBeenCalled();

    act(() => accept());

    expect(metadata.researched).toBe(true);
    expect(forceUpdate).toHaveBeenCalledTimes(1);
  });

  it("does not repaint when the player denies the deferred confirmation", () => {
    const controller = new PolicyBtnController(global.game);
    let deny;
    global.game.ui.confirm = jest.fn((title, message, onAccept, onDeny) => {
      deny = onDeny;
    });
    const button = mount(global.game, controller);

    click(button);
    act(() => deny());

    expect(metadata.researched).toBe(false);
    expect(forceUpdate).not.toHaveBeenCalled();
  });
});
