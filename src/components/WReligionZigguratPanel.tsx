import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { usePerMount } from "./hooks";
import WButton from "./WButton";
import WPanel from "./WPanel";
import WReligionStackableButton from "./WReligionStackableButton";

const WTransformButton: React.FC<{
  controller: TransformBtnControllerLike;
  options: ButtonOptions;
}> = ({ controller, options }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel(options);

  return (
    <WButton
      model={model}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={[model.allLink, model.halfLink, model.fifthLink]}
    />
  );
};

const WRefineTearsButton: React.FC<{
  controller: RefineTearsBtnControllerLike;
  options: ButtonOptions;
}> = ({ controller, options }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel(options);

  const segments = [
    model.hundredLink,
    model.twentyFiveLink,
    model.fiveLink,
  ].map((segment) => ({
    title: segment.title,
    visible: segment.visible,
    handler: () => {
      controller.buyItem(model, null, segment.count);
      forceUpdate();
    },
  }));

  return (
    <WButton
      model={model}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
      segments={segments}
    />
  );
};

const WReligionZigguratPanel: React.FC = () => {
  const zigguratController = usePerMount(
    () => new com.nuclearunicorn.game.ui.ZigguratBtnController(game),
  );
  const alicornsController = usePerMount(
    () =>
      new classes.ui.religion.TransformBtnController(game, {
        updateVisible(model) {
          model.visible =
            this.hasResources(model) ||
            (this.game.resPool.get("alicorn").value > 0 &&
              this.game.resPool.get("timeCrystal").unlocked);
        },
        gainMultiplier() {
          return 1 + this.game.getEffect("tcRefineRatio");
        },
        gainedResource: "timeCrystal",
        applyAtGain() {
          this.game.upgrade({
            zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"],
          });
        },
        logTextID: "religion.sacrificeAlicornsBtn.sacrifice.msg",
        logfilterID: "alicornSacrifice",
      }),
  );
  const refineTearsController = usePerMount(
    () =>
      new classes.ui.religion.RefineTearsBtnController(game, {
        updateVisible(model) {
          model.visible = Boolean(
            this.game.religion.getZU("blackPyramid")!.unlocked,
          );
        },
      }),
  );
  const refineTCController = usePerMount(
    () =>
      new classes.ui.religion.TransformBtnController(game, {
        updateVisible(model) {
          model.visible = this.hasResources(model);
        },
        gainMultiplier() {
          return (
            1 +
            this.game.getEffect("relicRefineRatio") *
              this.game.religion
                .getZU("blackPyramid")!
                .getEffectiveValue(this.game)
          );
        },
        gainedResource: "relic",
        logTextID: "religion.refineTCsBtn.refine.msg",
        logfilterID: "tcRefine",
      }),
  );

  if (game.bld.get("ziggurat").on <= 0) {
    return null;
  }

  return (
    <WPanel manager={game.religion} title={$I("religion.panel.ziggurat.label")}>
      <WTransformButton
        controller={game.religion.unicornSacController}
        options={{
          name: $I("religion.sacrificeBtn.label"),
          description: $I("religion.sacrificeBtn.desc"),
          prices: [{ name: "unicorns", val: 2500 }],
        }}
      />
      <WTransformButton
        controller={alicornsController}
        options={{
          name: $I("religion.sacrificeAlicornsBtn.label"),
          description: $I("religion.sacrificeAlicornsBtn.desc"),
          prices: [{ name: "alicorn", val: 25 }],
        }}
      />
      <WRefineTearsButton
        controller={refineTearsController}
        options={{
          name: $I("religion.refineTearsBtn.label"),
          description: $I("religion.refineTearsBtn.desc"),
          prices: [{ name: "tears", val: 10000 }],
        }}
      />
      <WTransformButton
        controller={refineTCController}
        options={{
          name: $I("religion.refineTCsBtn.label"),
          description: $I("religion.refineTCsBtn.desc"),
          prices: [{ name: "timeCrystal", val: 25 }],
        }}
      />
      {game.religion.zigguratUpgrades.map((upgr) => (
        <WReligionStackableButton
          key={upgr.name}
          controller={zigguratController}
          options={{ id: upgr.name }}
        />
      ))}
    </WPanel>
  );
};

export default WReligionZigguratPanel;
