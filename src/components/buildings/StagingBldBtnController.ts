import { BuildingBtnModernController } from "./BuildingBtnModernController";

export class StagingBldBtnController extends BuildingBtnModernController {
  fetchModel(
    options: StagingBldButtonOptions,
  ): StagingBldBtnModel<StagingBldButtonOptions> {
    const model = super.fetchModel(
      options,
    ) as StagingBldBtnModel<StagingBldButtonOptions>;
    model.stageLinks = this.getStageLinks(model);
    if (
      typeof model.metadata.isAutomationEnabled == "boolean" ||
      (model.metadata.stages &&
        typeof model.metaAccessor.meta.isAutomationEnabled == "boolean") //stage hack
    ) {
      const isEnabled = model.metaAccessor.meta.isAutomationEnabled;
      model.toggleAutomationLink = {
        title: isEnabled ? "A" : "*",
        tooltip: isEnabled ? $I("btn.aon.tooltip") : $I("btn.aoff.tooltip"),
        //reserved for mobile
        //if you remove it one more time I will find where you live
        enabled: (model.metadata.val as number) > 0,
        cssClass: isEnabled ? "auto-on" : "auto-off",
        handler: () => {
          this.handleToggleAutomationLinkClick(model);
        },
      };
    }

    return model;
  }

  getLinks(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): Array<ButtonSegmentModel | ButtonSegmentModel[]> {
    const segments = super.getLinks(model);
    segments.push(...model.stageLinks);
    return segments;
  }

  getEffects(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): Record<string, number> | undefined {
    let effects = model.metadata.effects;
    const stages = model.metadata.stages;
    const currentStage = stages[model.metadata.stage];
    if (currentStage && currentStage.effects) {
      effects = currentStage.effects;
    }
    return effects;
  }

  getTotalEffects(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): Record<string, number> | undefined {
    return this.getMetadataRaw(model).totalEffectsCached;
  }

  getStageLinks(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): ButtonSegmentModel[] {
    const stages = model.metadata.stages;
    const stage = model.metadata.stage || 0;

    const downgradeHandler = () => {
      this.downgrade(model);
    };
    const upgradeHandler = () => {
      this.upgrade(model);
    };

    const stageLinks: ButtonSegmentModel[] = [];
    for (let i = 1; i < stages.length; i++) {
      if (i <= stage) {
        //downgrade
        if (!this.game.opts.hideDowngrade) {
          stageLinks.push({
            title: "v",
            handler: downgradeHandler,
            enabled: true,
          });
        }
      } else {
        //upgrade
        if (!stages[i].stageUnlocked) {
          continue;
        }
        stageLinks.push({
          title: "^",
          handler: upgradeHandler,
          enabled: true,
        });
      } //if
    }

    return stageLinks;
  }

  getDescription(model: StagingBldBtnModel<StagingBldButtonOptions>): string {
    if (model.metadata.stages) {
      const stages = model.metaAccessor.meta.stages;
      const description = stages[model.metaAccessor.meta.stage].description;
      return typeof description != "undefined" ? description : "";
    }
    const description = model.metadata.description;
    return typeof description != "undefined" ? description : "";
  }

  handleToggleAutomationLinkClick(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): void {
    const building = model.metadata;
    building.isAutomationEnabled = !building.isAutomationEnabled;
    model.metaAccessor.meta.isAutomationEnabled = building.isAutomationEnabled; //stage hack
    this.game.upgrade({ buildings: [building.name] });
  }

  downgrade(model: StagingBldBtnModel<StagingBldButtonOptions>): void {
    if (this.game.opts.noConfirm) {
      this.deltagrade(model, -1);
    } else {
      this.game.ui.confirm("", $I("buildings.downgrade.confirmation.msg"), () =>
        this.deltagrade(model, -1),
      );
    }
  }

  upgrade(model: StagingBldBtnModel<StagingBldButtonOptions>): void {
    if (this.game.opts.noConfirm) {
      this.deltagrade(model, +1);
    } else {
      this.game.ui.confirm("", $I("buildings.upgrade.confirmation.msg"), () =>
        this.deltagrade(model, +1),
      );
    }
  }

  /**
   * Upgrade or downgrade building
   * @param {*} model
   * @param {*} delta
   */
  deltagrade(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
    delta: number,
  ): void {
    const metadataRaw = this.getMetadataRaw(model);
    const undo = this.game.registerUndoChange();
    const stages = metadataRaw.stages;
    const labelBefore = stages[metadataRaw.stage].label;
    const labelAfter = stages[Math.max(0, metadataRaw.stage + delta)].label;
    undo.addEvent(
      this.game.bld.id,
      {
        action: "deltagrade",
        metaId: model.options.building,
        val: delta,
      },
      delta > 0
        ? $I("ui.undo.bld.upgrade", [labelBefore, labelAfter])
        : $I("ui.undo.bld.downgrade", [labelBefore, labelAfter]),
    );

    if ((metadataRaw.val as number) > 0) {
      //Sell until 0 are left (to refund to the player)
      undo.addEvent(
        this.game.bld.id,
        {
          //The order of these undo events matters A LOT
          action: "sell",
          metaId: model.options.building,
          val: metadataRaw.val,
        },
        $I("ui.undo.bld.sell", [metadataRaw.val, labelBefore]),
      );
      this.sellInternal(model, 0, false /*requireSellLink*/);
    }
    if (metadataRaw.stage) {
      metadataRaw.stage = Math.max(0, metadataRaw.stage + delta);
    } else {
      metadataRaw.stage = Math.max(0, delta);
    }

    metadataRaw.val = 0; //TODO: fix by using separate value flags
    metadataRaw.on = 0;
    if (metadataRaw.calculateEffects) {
      metadataRaw.calculateEffects(metadataRaw, this.game);
    }
    this.game.time.queue.onDeltagrade(model.options.building);

    this.game.upgrade(metadataRaw.upgrades);
    this.game.render();
  }

  getMetadataRaw(
    model: StagingBldBtnModel<StagingBldButtonOptions>,
  ): StagedBuilding {
    return this.game.bld.get(model.metadata.name);
  }
}

registerClass(
  "classes.ui.btn.StagingBldBtnController",
  StagingBldBtnController,
);
