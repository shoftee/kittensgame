// Unit tests for the RedeemGiftButtonController — the unwrap button in the
// village tab's Management panel, gated on the elder box.
import { createFakeGame } from "@/test/helpers/fake-game";
import { RedeemGiftButtonController } from "@/src/components/village/RedeemGiftButtonController";

describe("RedeemGiftButtonController", () => {
  let game;
  let controller;
  let elderBox;

  beforeEach(() => {
    game = createFakeGame();
    elderBox = { value: 1, isHidden: false };
    game.resPool.get = jest.fn((name) =>
      name === "elderBox" ? elderBox : { name },
    );
    game.isEldermass = jest.fn(() => false);
    game.ui.confirm = jest.fn();
    game.redeemGift = jest.fn();
    controller = new RedeemGiftButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns its name", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$village.btn.unwrap$");
    expect(model.description).toBe("");
  });

  it("asks for confirmation before redeeming", () => {
    const model = controller.fetchModel({});

    const result = controller.buyItem(model);

    expect(game.ui.confirm).toHaveBeenCalledWith(
      "",
      "$village.btn.unwrap.confirmation.msg$",
      expect.any(Function),
    );
    expect(game.redeemGift).not.toHaveBeenCalled();
    expect(result).toEqual({ itemBought: true, reason: "item-is-free" });
  });

  it("redeems the gift once the confirmation is accepted", () => {
    controller.buyItem(controller.fetchModel({}));

    const onConfirm = game.ui.confirm.mock.calls[0][2];
    onConfirm();

    expect(game.redeemGift).toHaveBeenCalledTimes(1);
  });

  it("does not redeem the gift when the confirmation is declined", () => {
    controller.buyItem(controller.fetchModel({}));

    expect(game.redeemGift).not.toHaveBeenCalled();
  });

  it("is visible with an unhidden elder box outside Eldermass", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("stays hidden without an elder box", () => {
    elderBox.value = 0;
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("stays hidden while the elder box is hidden", () => {
    elderBox.isHidden = true;
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("stays hidden during Eldermass", () => {
    game.isEldermass.mockReturnValue(true);
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
