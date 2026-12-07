import { createFakeGame } from "@/test/helpers/fake-game";
import { PayDebtBtnController } from "@/src/components/religion/PayDebtBtnController";
import { renderLabel } from "@/test/helpers/render-label";

describe("PayDebtBtnController", () => {
  let game;
  let controller;
  let pactsManager;

  beforeEach(() => {
    pactsManager = {
      necrocornDeficit: 3,
      getDebtPaymentPrice: jest.fn(() => 3),
      canPayDebt: jest.fn(() => true),
      payDebt: jest.fn(),
    };
    game = createFakeGame({
      religion: { pactsManager },
      getEffect: jest.fn(() => 0),
      getLimitedDR: jest.fn(() => 0),
      updateCaches: jest.fn(),
    });
    controller = new PayDebtBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("defaults", () => {
    it("shows the tooltip name and the resource hover", () => {
      const result = controller.defaults();

      expect(result.tooltipName).toBe(true);
      expect(result.hasResourceHover).toBe(true);
    });

    it("prices the debt as a have/need pair rather than a plain total", () => {
      expect(controller.defaults().simplePrices).toBe(false);
    });
  });

  describe("presentation", () => {
    it("labels the button", () => {
      expect(renderLabel(controller.getName({}))).toContain(
        "$religion.pact.payDebt.label$",
      );
    });

    it("describes settling the deficit", () => {
      expect(controller.getDescription({})).toBe(
        "$religion.pact.payDebt.desc$",
      );
    });

    it("charges the debt payment price in necrocorns", () => {
      pactsManager.getDebtPaymentPrice.mockReturnValue(7);

      expect(controller.getPrices({})).toEqual([{ name: "necrocorn", val: 7 }]);
    });
  });

  describe("updateEnabled", () => {
    it("is enabled while a debt is owed and affordable", () => {
      game.resPool.hasRes.mockReturnValue(true);
      const model = { options: {} };

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });

    it("is disabled when no debt is payable", () => {
      game.resPool.hasRes.mockReturnValue(true);
      pactsManager.canPayDebt.mockReturnValue(false);
      const model = { options: {} };

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });

    it("is disabled when the necrocorns do not cover the debt", () => {
      game.resPool.hasRes.mockReturnValue(false);
      const model = { options: {} };

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });
  });

  describe("updateVisible", () => {
    it("is hidden while no debt is owed", () => {
      pactsManager.canPayDebt.mockReturnValue(false);
      const model = {};

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });

    it("is shown while a debt is owed", () => {
      const model = {};

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("stays visible in dev mode so the button can be inspected", () => {
      pactsManager.canPayDebt.mockReturnValue(false);
      game.devMode = true;
      const model = {};

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });
  });

  describe("buyItem", () => {
    it("settles the debt", () => {
      game.resPool.hasRes.mockReturnValue(true);
      const model = controller.fetchModel({});

      const result = controller.buyItem(model, {});

      expect(result.itemBought).toBe(true);
      expect(pactsManager.payDebt).toHaveBeenCalled();
    });

    it("refuses when the necrocorn store cannot cover the debt", () => {
      game.resPool.hasRes.mockReturnValue(false);
      const model = controller.fetchModel({});

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "cannot-afford",
      });
      expect(pactsManager.payDebt).not.toHaveBeenCalled();
    });

    it("refuses in a read-only game", () => {
      game.resPool.hasRes.mockReturnValue(true);
      game.isReadOnly.mockReturnValue(true);
      const model = controller.fetchModel({});

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "read-only",
      });
      expect(pactsManager.payDebt).not.toHaveBeenCalled();
    });
  });
});
