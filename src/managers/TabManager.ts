/**
 * A base class for every tab manager component like science, village, bld, etc
 * Ideally every manager should be a subclass of a TabManager. See reference implementation in religion.js
 */

interface TabManagerMeta {
  meta: TabManagerMetaRow[];
  provider?: {
    getEffect(item: TabManagerMetaRow, effectName: string): number;
  } | null;
}

interface TabManagerMetaRow {
  name: string;
  effects?: Record<string, number>;
  stages?: { effects?: Record<string, number> }[];
  stage?: number;
  totalEffectsCached?: Record<string, number>;
  researched?: boolean;
  on?: number;
  [field: string]: unknown;
}

export class TabManager {
  //effectsCachedExisting is a table of the names of every possible effect on each item in this game tab.
  //If an effect somehow isn't in here, the TabManager doesn't know it exists.
  effectsCachedExisting: Record<string, number> = {};
  meta: TabManagerMeta[] = [];
  panelData: Record<string, { collapsed: boolean }> = {};

  //Declared by subclasses; listed here so the base methods that rely on
  //them (updateEffectCached, etc.) are part of the checked contract.
  declare game: GamePage;
  declare id: string;
  declare effectsBase: Record<string, number>;

  registerPanel(id: string, panel: Panel): void {
    if (!this.panelData[id]) {
      this.panelData[id] = {
        collapsed: panel.collapsed,
      };
    }
    panel.collapsed = this.panelData[id].collapsed;
    const onToggle = panel.onToggle;
    panel.onToggle = (collapsed) => {
      onToggle.call(panel, collapsed);
      this.panelData[id].collapsed = collapsed;
    };
  }

  /**
   * @param meta	- metadata set (e.g. buildings list, upgrades list, etc)
   * @param provider - any object having getEffect(metaElem, effectName) method
   */
  registerMeta<T extends { name: string }>(
    type: "research" | "stackable" | false,
    meta: T[],
    provider: { getEffect(item: T, effectName: string): number } | null,
  ): void {
    if (!type) {
      this.meta.push({
        meta: meta,
        provider: provider as TabManagerMeta["provider"],
      });
    } else if (type == "research") {
      this.meta.push({
        meta: meta,
        provider: {
          getEffect: function (item, effect) {
            return item.researched && item.effects ? item.effects[effect] : 0;
          },
        },
      });
    } else if (type == "stackable") {
      this.meta.push({
        meta: meta,
        provider: {
          getEffect: function (item, effect) {
            return item.effects
              ? item.effects[effect] * (item.on as number)
              : 0;
          },
        },
      });
    }
  }

  /*
		TODO: do we need this? can this be simplified?
	*/
  setEffectsCachedExisting(): void {
    // Set effectsCachedExisting based on meta
    for (let a = 0; a < this.meta.length; a++) {
      if (this.meta[a].meta) {
        for (let i = 0; i < this.meta[a].meta.length; i++) {
          for (const effect in this.meta[a].meta[i].effects) {
            this.effectsCachedExisting[effect] = 0;
          }
        }
      }
    }
    // Set effectsCachedExisting based on effectsBase
    if (typeof this.effectsBase == "object") {
      for (const effect in this.effectsBase) {
        this.effectsCachedExisting[effect] = 0;
      }
    }
  }

  updateEffectCached(): void {
    let effectsBase = this.effectsBase;
    if (effectsBase) {
      effectsBase = this.game.resPool.addBarnWarehouseRatio(effectsBase);
    }

    //Initialize effectsCachedExisting to effectsBase
    for (const name in this.effectsCachedExisting) {
      this.effectsCachedExisting[name] =
        effectsBase && effectsBase[name] ? effectsBase[name] : 0;
    }

    for (let i = 0; i < this.meta.length; i++) {
      //This will collect all meta effects into effectsCachedExisting
      //We're just using it as a temporary holding area
      this.updateMetaEffectCached(this.meta[i]);
    }

    const globalEffects: Record<string, number> = this.game.globalEffectsCached;
    for (const name in this.effectsCachedExisting) {
      let effect = this.effectsCachedExisting[name];
      this.effectsCachedExisting[name] = 0; //zero it out after using it

      // Previously, catnip demand (or other buildings that both affect the same resource)
      // could have theoretically had more than 100% reduction because they diminished separately,
      // this takes the total effect and diminishes it as a whole.
      if (this._hasLimitedDiminishingReturn(name) && effect !== 0) {
        effect = this.game.getLimitedDR(effect, 1);
      }

      // Add effect in globalEffectsCached, in addition of other managers
      globalEffects[name] =
        typeof globalEffects[name] == "number"
          ? globalEffects[name] + effect
          : effect;
    }
  }

  updateMetaEffectCached(metadata: TabManagerMeta): void {
    //The object named "metadata" is a group of items from a panel in a tab in the game.
    //For example, all Bonfire buildings, or all Order of the Sun upgrades, or all policies.
    for (let i = 0; i < metadata.meta.length; i++) {
      const meta = metadata.meta[i];
      meta.totalEffectsCached = {};
      //The object named "meta" is an individual item in the game.

      //Every provider ultimately reads the value out of the item's own effects,
      //so an effect the item does not define can only ever come back as 0.
      //Looping over the item's effects instead of every effect name the manager
      //knows about skips ~98% of the calls for an identical result.
      let effects = meta.effects;
      if (meta.stages) {
        //stageable buildings swap their effects out with the active stage
        const stage = meta.stages[meta.stage || 0];
        if (stage && stage.effects) {
          effects = stage.effects;
        }
      }

      //Populate totalEffectsCached by looping through the effects this item has
      for (const effectName in effects) {
        //effects not registered on the manager were skipped before, keep skipping them
        if (!(effectName in this.effectsCachedExisting)) {
          continue;
        }
        let effect;
        if (metadata.provider) {
          effect = metadata.provider.getEffect(meta, effectName) || 0;
        } else {
          effect = effects[effectName] || 0;
        }
        if (effect != 0) {
          //ONLY create the entry if it matters
          meta.totalEffectsCached[effectName] = effect;
          //Hack to reduce number of nested loops:
          // temporarily collect the values in effectsCachedExisting.
          this.effectsCachedExisting[effectName] += effect;
        }
      }
    }
  }

  _hasLimitedDiminishingReturn(name: string): boolean {
    return (
      name == "catnipDemandRatio" ||
      name == "fursDemandRatio" ||
      name == "ivoryDemandRatio" ||
      name == "spiceDemandRatio" ||
      name == "unhappinessRatio"
    );
  }

  /**
   * Returns a cached combined value of effect of all managers, for effect existing in the manager
   * Will calculate effect value of the manager if the value of effect of all managers is not yet implemented (launch of the game)
   */
  /*
	getEffect: function(name){
		// Search only if effect exists in the manager
		if (typeof(this.effectsCachedExisting[name]) == "undefined"){
			return 0;
		}
		// Search only if effect is not yet in the globalEffectsCached
		var cached = this.game.globalEffectsCached[name];
		if (cached != undefined) {
			return cached;
		}

		// Search
		var effect = 0;
		for (var i = 0; i< this.meta.length; i++){
			var effectMeta = this.getMetaEffect(name, this.meta[i]);
			effect += effectMeta;
		}
		return effect;
	},
*/
  /**
   * Returns an effect from a generic array of effects like gamePage.bld.buildingsData
   * Replacement for getEffect() method
   */
  getMetaEffect(name: string, metadata: TabManagerMeta): number {
    let totalEffect = 0;
    if (!metadata.meta) {
      return 0;
    }
    for (let i = 0; i < metadata.meta.length; i++) {
      const meta = metadata.meta[i];
      //
      // This is an ugly hack for managers like workshop or science
      // Ideally just a getter handler should be called there returning correct value
      //

      let effect = 0;
      if (meta.totalEffectsCached) {
        effect = meta.totalEffectsCached[name] || 0;
      }
      totalEffect += effect;
    }

    return totalEffect || 0;
  }

  getMeta<T extends { name: string }>(
    name: string,
    metadata: T[],
  ): T | undefined {
    for (let i = 0; i < metadata.length; i++) {
      const meta = metadata[i];

      if (meta.name == name) {
        return meta;
      }
    }
    console.error("Could not find metadata for", name, "in", metadata);
  }

  /**
   * @param {string} [metaId] A human-readable name for the metadata we're trying to load.
   * 				Optional parameter displayed only in error logging messages.
   * 				Exists for developer convenience purposes.
   */
  loadMetadata(meta: object[], saveMeta: object[], metaId?: string): void {
    if (!saveMeta) {
      console.trace();
      console.warn(
        "Unable to load metadata table '" + metaId + "', save record is empty",
      );
      return;
    }

    for (let i = 0; i < saveMeta.length; i++) {
      const savedMetaElem = (saveMeta as TabManagerMetaRow[])[i];

      if (savedMetaElem != null) {
        const elem = this.getMeta(
          savedMetaElem.name,
          meta as TabManagerMetaRow[],
        );

        if (!elem) {
          continue;
        }

        for (const fld in savedMetaElem) {
          if (fld == "name") {
            continue;
          }
          if (!Object.prototype.hasOwnProperty.call(elem, fld)) {
            console.warn("Can't find elem." + fld + " in", elem);
          }
          if (savedMetaElem[fld] !== undefined) {
            if (
              savedMetaElem[fld] != null &&
              typeof savedMetaElem[fld] == "object"
            ) {
              this.loadMetadata(
                elem[fld] as TabManagerMetaRow[],
                savedMetaElem[fld] as TabManagerMetaRow[],
                `${metaId}.${fld}`,
              );
            } else {
              elem[fld] = savedMetaElem[fld];
            }
          }
        }
      }
    }
  }

  /**
   *
   * @param {*} meta
   * @param {*} fields
   * @param {*} replacer - function(key, value)
   * If returns undefined, metadata field will not be serialized
   * @returns
   */
  filterMetadata(
    meta: object[],
    fields: string[],
    replacer?: MetadataReplacer,
  ): FilteredMetadata[] {
    const filtered: FilteredMetadata[] = [];
    for (let i = 0; i < meta.length; i++) {
      const clone: FilteredMetadata = {};

      for (let j = 0; j < fields.length; j++) {
        const fld = fields[j];
        /*if (!meta[i].hasOwnProperty(fld)){
					console.warn("Can't find elem." + fld + " in", meta[i]);
				}*/

        let value = (meta[i] as TabManagerMetaRow)[fld];
        if (replacer) {
          value = replacer(fld, (meta[i] as TabManagerMetaRow)[fld]);
        } else {
          value = (meta[i] as TabManagerMetaRow)[fld];
        }

        if (value !== undefined) {
          clone[fld] = value;
        }
      }
      filtered.push(clone);
    }
    return filtered;
  }

  //TODO: add saveMetadata

  /**
   * TODO: this logic is very confusing. Ideally the only place devs need to change should be building metadata.
   */
  resetStateStackable(row: { name: string }): void {
    const bld = row as TabManagerMetaRow;
    bld.val = 0;
    bld.on = 0;
    if (bld.noStackable == "undefined") {
      bld.noStackable = false;
    }
    if (bld.isAutomationEnabled != undefined) {
      bld.isAutomationEnabled = null;
    }

    // Automatic settings of togglable

    if (bld.lackResConvert != undefined) {
      // Exceptions (when convertion is caused by an upgrade)
      bld.togglable = true;
    }

    for (const effect in bld.effects) {
      if (
        effect == "energyConsumption" ||
        effect == "magnetoRatio" ||
        effect == "productionRatio"
      ) {
        // Exceptions (when energyConsumption is caused by an upgrade)
        bld.togglable =
          bld.name == "oilWell" ||
          bld.name == "biolab" ||
          bld.name == "chronosphere" ||
          bld.name == "aiCore"
            ? false
            : true;
      }
    }
  }

  resetStateResearch(): void {
    //TODO
  }
}

registerClass("com.nuclearunicorn.core.TabManager", TabManager);
