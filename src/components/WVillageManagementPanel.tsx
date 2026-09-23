import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import { usePerMount } from "./hooks";
import WButton from "./WButton";
import WPanel from "./WPanel";
import WTooltipContent from "./WTooltipContent";

const WVillageManagementPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const happinessRef = React.useRef<HTMLTableCellElement>(null);
  const huntController = usePerMount(
    () => new classes.village.ui.HuntButtonController(game),
  );
  const festivalController = usePerMount(
    () => new classes.village.ui.FestivalButtonController(game),
  );
  const optimizeJobsController = usePerMount(
    () =>
      new classes.village.ui.VillageButtonController(game, {
        updateVisible(model) {
          model.visible =
            Boolean(game.village.leader) &&
            game.village.canHaveLeaderOrPromote();
        },
      }),
  );
  const promoteController = usePerMount(
    () =>
      new classes.village.ui.VillageButtonController(game, {
        updateVisible(model) {
          model.visible =
            Boolean(game.village.leader) &&
            game.village.canHaveLeaderOrPromote();
        },
      }),
  );
  const redeemGiftController = usePerMount(
    () =>
      new classes.village.ui.VillageButtonController(game, {
        updateVisible(model) {
          const elderBox = game.resPool.get("elderBox");
          model.visible =
            !game.isEldermass() && elderBox.value > 0 && !elderBox.isHidden;
        },
      }),
  );

  const visible =
    game.village.getKittens() >= 5 || game.resPool.get("zebras").value > 0;

  const manpowerCost = 100 - game.getEffect("huntCatpowerDiscount");
  const huntModel = huntController.fetchModel({
    name: $I("village.btn.hunters"),
    description: $I("village.btn.hunters.desc"),
    prices: [{ name: "manpower", val: manpowerCost }],
  });

  const festivalModel = festivalController.fetchModel({
    name: $I("village.btn.festival"),
    description: $I("village.btn.festival.desc"),
    handler: () => game.village.holdFestival(1),
    prices: [
      { name: "manpower", val: 1500 },
      { name: "culture", val: 5000 },
      { name: "parchment", val: 2500 },
    ],
  });
  const festivalLink = (
    segment: ButtonSegmentModel,
    rightmost: boolean,
  ): ButtonSegmentModel => ({
    title: segment.title,
    visible: segment.visible,
    cssClass:
      segment.visible !== false && rightmost ? "rightestLink" : undefined,
    handler: () => {
      segment.handler(new Event("click"), (result: boolean) => {
        if (result) {
          forceUpdate();
        }
      });
      forceUpdate();
    },
  });

  const optimizeJobsModel = optimizeJobsController.fetchModel({
    name: $I("village.btn.manage"),
    description: $I("village.btn.manage.desc"),
    handler: () => game.village.optimizeJobs(),
  });

  const promoteModel = promoteController.fetchModel({
    name: $I("village.btn.promote"),
    description: $I("village.btn.promote.desc"),
  });

  const redeemGiftModel = redeemGiftController.fetchModel({
    name: $I("village.btn.unwrap"),
    description: "",
    handler: () => {
      game.ui.confirm("", $I("village.btn.unwrap.confirmation.msg"), () => {
        game.redeemGift();
        forceUpdate();
      });
    },
  });

  const happiness = game.village.happiness * 100;
  const happinessVal =
    happiness < 10000
      ? Math.floor(happiness)
      : game.getDisplayValueExt(happiness);
  const festivalDays = game.calendar.festivalDays;

  return (
    <WPanel
      manager={game.village}
      title={$I("village.panel.management")}
      visible={visible}
    >
      <table className="village-table">
        <tbody>
          <tr>
            <td ref={happinessRef} className="village-happiness">
              {$I("village.census.lbl.happiness")}: {happinessVal}%
              {festivalDays ? (
                <>
                  <br />
                  <br />
                  {$I("village.census.lbl.festival.duration")}{" "}
                  {game.toDisplayDays(festivalDays)}
                </>
              ) : null}
            </td>
            <td>
              <WButton
                model={huntModel}
                onAction={(event) => {
                  const result = huntController.buyItem(huntModel, event);
                  if (result.itemBought) {
                    forceUpdate();
                  }
                }}
                tooltip={() =>
                  ButtonModernHelper.getTooltipHTML(huntController, huntModel)
                }
                segments={[
                  huntModel.allLink,
                  huntModel.halfLink,
                  huntModel.fifthLink,
                ].map((segment) => ({
                  ...segment,
                  handler: (event: Event) => {
                    segment.handler(event);
                    forceUpdate();
                  },
                }))}
              />
              <WButton
                model={festivalModel}
                onAction={(event) => {
                  const result = festivalController.buyItem(
                    festivalModel,
                    event,
                  );
                  if (result.itemBought) {
                    forceUpdate();
                  }
                }}
                tooltip={() =>
                  ButtonModernHelper.getTooltipHTML(
                    festivalController,
                    festivalModel,
                  )
                }
                segments={[
                  festivalLink(festivalModel.x100Link, true),
                  festivalLink(festivalModel.x10Link, false),
                ]}
              />
              <WButton
                model={optimizeJobsModel}
                onAction={() => {
                  game.village.optimizeJobs();
                  forceUpdate();
                }}
                tooltip={() =>
                  ButtonModernHelper.getTooltipHTML(
                    optimizeJobsController,
                    optimizeJobsModel,
                  )
                }
              />
              <WButton
                model={promoteModel}
                onAction={(event) => {
                  const mouseEvent = event as MouseEvent;
                  if (
                    mouseEvent.shiftKey ||
                    mouseEvent.ctrlKey ||
                    mouseEvent.metaKey
                  ) {
                    game.village.promoteKittensRepeatedly();
                  } else {
                    game.village.promoteKittens();
                  }
                  forceUpdate();
                }}
                tooltip={() =>
                  ButtonModernHelper.getTooltipHTML(
                    promoteController,
                    promoteModel,
                  )
                }
              />
              <WButton
                model={redeemGiftModel}
                onAction={() => {
                  game.ui.confirm(
                    "",
                    $I("village.btn.unwrap.confirmation.msg"),
                    () => {
                      game.redeemGift();
                      forceUpdate();
                    },
                  );
                }}
                tooltip={() =>
                  ButtonModernHelper.getTooltipHTML(
                    redeemGiftController,
                    redeemGiftModel,
                  )
                }
              />
            </td>
          </tr>
        </tbody>
      </table>
      <WTooltipContent target={happinessRef} left={200}>
        {$I("village.panel.management.desc")}
      </WTooltipContent>
    </WPanel>
  );
};

export default WVillageManagementPanel;
