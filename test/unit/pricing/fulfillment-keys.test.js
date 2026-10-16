// Unit tests for the controller getRecipeKey overrides.
import { createFakeGame } from "@/test/helpers/fake-game";
import { BuildingBtnModernController } from "@/src/components/buildings/BuildingBtnModernController";
import { RefineCatnipButtonController } from "@/src/components/buildings/RefineCatnipButtonController";
import { EmbassyButtonController } from "@/src/components/trade/EmbassyButtonController";
import { SendExplorersButtonController } from "@/src/components/trade/SendExplorersButtonController";
import { PayDebtBtnController } from "@/src/components/religion/PayDebtBtnController";
import { PactsBtnController } from "@/src/components/religion/PactsBtnController";
import { RefineTearsBtnController } from "@/src/components/religion/RefineTearsBtnController";
import { ReligionBtnController } from "@/src/components/religion/ReligionBtnController";
import { TranscendenceBtnController } from "@/src/components/religion/TranscendenceBtnController";
import { ZigguratBtnController } from "@/src/components/religion/ZigguratBtnController";
import { PlanetBuildingBtnController } from "@/src/components/space/PlanetBuildingBtnController";
import { SpaceProgramBtnController } from "@/src/components/space/SpaceProgramBtnController";
import { PolicyBtnController } from "@/src/components/science/PolicyBtnController";
import { TechButtonController } from "@/src/components/science/TechButtonController";
import { UpgradeHQController } from "@/src/components/village/UpgradeHQController";
import { CraftButtonController } from "@/src/components/workshop/CraftButtonController";
import { UpgradeButtonController } from "@/src/components/workshop/UpgradeButtonController";
import { ZebraUpgradeButtonController } from "@/src/components/workshop/ZebraUpgradeButtonController";
import { ChronoforgeBtnController } from "@/src/components/time/ChronoforgeBtnController";
import { FixCryochamberBtnController } from "@/src/components/time/FixCryochamberBtnController";
import { VoidSpaceBtnController } from "@/src/components/time/VoidSpaceBtnController";

describe("getRecipeKey", () => {
  let game;

  beforeEach(() => {
    game = createFakeGame();
  });

  function keyFor(Controller, model) {
    return new Controller(game).getRecipeKey(model);
  }

  function meta(name) {
    return { metadata: { name } };
  }

  it("keys metadata controllers by family and row name", () => {
    expect(keyFor(BuildingBtnModernController, meta("mine"))).toBe("bld:mine");
    expect(keyFor(TechButtonController, meta("archery"))).toBe("tech:archery");
    expect(keyFor(PolicyBtnController, meta("liberty"))).toBe("policy:liberty");
    expect(keyFor(UpgradeButtonController, meta("saw"))).toBe("upg:saw");
    expect(keyFor(ZebraUpgradeButtonController, meta("zebraCircus"))).toBe(
      "zebra:zebraCircus",
    );
    expect(keyFor(ReligionBtnController, meta("goldenSpire"))).toBe(
      "ru:goldenSpire",
    );
    expect(keyFor(ZigguratBtnController, meta("unicornTomb"))).toBe(
      "zu:unicornTomb",
    );
    expect(keyFor(TranscendenceBtnController, meta("blackObelisk"))).toBe(
      "tu:blackObelisk",
    );
    expect(keyFor(PactsBtnController, meta("pactOfCleansing"))).toBe(
      "pact:pactOfCleansing",
    );
    expect(keyFor(SpaceProgramBtnController, meta("orbitalLaunch"))).toBe(
      "program:orbitalLaunch",
    );
    expect(keyFor(PlanetBuildingBtnController, meta("sattelite"))).toBe(
      "spaceBld:sattelite",
    );
    expect(keyFor(ChronoforgeBtnController, meta("nanohands"))).toBe(
      "cfu:nanohands",
    );
    expect(keyFor(VoidSpaceBtnController, meta("cryochambers"))).toBe(
      "vsu:cryochambers",
    );
  });

  it("keys the embassy button by the race option", () => {
    expect(
      keyFor(EmbassyButtonController, {
        options: { race: { name: "sharks" } },
      }),
    ).toBe("embassy:sharks");
  });

  it("keys the craft button by the craft row", () => {
    expect(keyFor(CraftButtonController, { craft: { name: "beam" } })).toBe(
      "craft:beam",
    );
  });

  it("keys the refine catnip button at the wood craft", () => {
    expect(keyFor(RefineCatnipButtonController, {})).toBe("craft:wood");
  });

  it("keys the synthetic action buttons", () => {
    expect(keyFor(UpgradeHQController, {})).toBe("action:upgradeHQ");
    expect(keyFor(RefineTearsBtnController, {})).toBe("action:refineTears");
    expect(keyFor(SendExplorersButtonController, {})).toBe(
      "action:sendExplorers",
    );
    expect(keyFor(PayDebtBtnController, {})).toBe("action:payDebt");
    expect(keyFor(FixCryochamberBtnController, {})).toBe(
      "action:fixCryochambers",
    );
  });
});
