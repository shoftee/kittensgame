import EffectData from "../data/effect-data";

/*
 * Effects metadata manager
 */
export class EffectsManager {
  game: GamePage;
  statics = {
    effectMeta: EffectData.createEffectMeta(),
  };

  constructor(game: GamePage) {
    this.game = game;
  }

  /**
   * Derives display metadata for the resource-flavoured effects (`woodPerTick`,
   * `catnipMax`, ...) by splitting the effect name into a resource prefix and a
   * known suffix.
   * @returns 0 when the name matches no resource, which is the
   *   signal for `getEffectMeta` to fall back to the statics table.
   */
  effectMeta(effectName: string): EffectMeta | 0 {
    const game = this.game;
    let resname;
    let restitle;
    let type;
    for (let i = 0; i < game.resPool.resources.length; i++) {
      const res = game.resPool.resources[i];
      if (effectName.indexOf(res.name) == 0) {
        resname = res.name;
        restitle = res.title || resname;
        restitle =
          restitle.charAt(0).toUpperCase() +
          restitle.substring(1, restitle.length);
        type = effectName.substring(resname.length, effectName.length);
        break;
      }
    }

    switch (true) {
      /* Worker pseudoeffect */
      case type == "":
        return {
          //title to be displayed for effect, id if not defined
          title: restitle,
          //effect will be hidden if resource is not unlocked
          resName: resname,
          //value will be affected by opts.usePerSecondValues
          type: "perTick",
        };
      case type == "PerTick":
        return {
          title: restitle,
          resName: resname,
          type: "perTick",
        };
      case type == "PerTickRatio":
        return {
          title: $I("effectsMgr.type.resRatio", [restitle]),
          resName: resname,
          type: "ratio",
        };
      case type == "ConsumptionAmbassadors":
        return {
          title: $I("effectsMgr.type.villageConsumption", [restitle]),
          resName: resname,
          type: "perTick",
        };
      case type == "Max":
        return {
          title: $I("effectsMgr.type.resMax", [restitle]),
          resName: resname,
        };
      case type == "MaxChallenge": //for when challenges change Max of resources; LDR to all other sources of Max
        return {
          title: $I("effectsMgr.type.resMax", [restitle]),
          resName: resname,
        };
      case type == "Ratio":
        return {
          title: $I("effectsMgr.type.resRatio", [restitle]),
          resName: resname,
          type: "ratio",
        };
      case type == "DemandRatio":
        return {
          title: $I("effectsMgr.type.resDemandRatio", [restitle]),
          resName: resname,
          type: "ratio",
        };
      case type == "PerTickBase" || type == "PerTickBaseSpace":
        return {
          title: $I("effectsMgr.type.resProduction", [restitle]),
          resName: resname,
          type: "perTick",
        };
      case type == "PerTickCon" ||
        type == "PerTickAutoprod" ||
        type == "PerTickProd" ||
        type == "PerTickSpace" ||
        type == "PerTickAutoprodSpace":
        return {
          title: $I("effectsMgr.type.resConversion", [restitle]),
          resName: resname,
          type: "perTick",
        };
      case type == "CraftRatio":
        return {
          title: $I("effectsMgr.type.resCraftRatio", [restitle]),
          resName: resname,
          type: "ratio",
        };
      case type == "GlobalCraftRatio":
        return {
          title: $I("effectsMgr.type.resGlobalCraftRatio", [restitle]),
          resName: resname,
          type: "ratio",
        };
      case type == "MaxRatio":
        return {
          title: $I("effectsMgr.type.resMaxRatio", [restitle]),
          resName: resname,
          type: "ratio",
        };
      default:
        return 0;
    }
  }
}

registerClass("com.nuclearunicorn.game.EffectsManager", EffectsManager);
