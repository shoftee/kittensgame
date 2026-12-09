import { TabManager } from "./TabManager";
import type { RowState } from "../data/row-state";
import { ZigguratBtnController } from "../components/religion/ZigguratBtnController";
import { OrderOfTheSunBtnController } from "../components/religion/OrderOfTheSunBtnController";
import { PactsBtnController } from "../components/religion/PactsBtnController";
import ReligionData from "../data/religion-data";

/**
 * Behold the bringer of light!
 */
const religionUpgradeSensitiveReligionUpgrades: Record<
  string,
  ReligionUpgradeName[]
> = {
  transcendence: [
    "solarchant",
    "scholasticism",
    "goldenSpire",
    "sunAltar",
    "stainedGlass",
    "basilica",
    "templars",
    "frescoes",
  ],
};

const transcendenceUpgradeSensitivePacts: Record<string, PactName[]> = {
  mausoleum: ["fractured"],
};

const challengeSensitiveZigguratUpgrades: Record<
  string,
  ZigguratUpgradeName[]
> = {
  blackSky: ["marker"],
};

export class ReligionManager extends TabManager {
  game: GamePage;
  transcendenceTier: number;
  faith: number;
  faithRatio: number;
  corruption: number;
  corruptionCached: CorruptionCache | null;
  alicornCounter: number;
  activeHolyGenocide: number;
  zigguratUpgrades: ZigguratUpgradeMetadata[];
  religionUpgrades: ReligionUpgradeMetadata[];
  transcendenceUpgrades: TranscendenceUpgradeMetadata[];
  pactsManager: PactsManager;

  constructor(game: GamePage) {
    super();

    this.game = game;

    subscribe("science/policyResearched", this.onPolicyResearched.bind(this));
    subscribe(
      "religion/religionUpgradeChanged",
      this.onReligionUpgradeChanged.bind(this),
    );
    subscribe(
      "religion/transcendenceUpgradeChanged",
      this.onTranscendenceUpgradeChanged.bind(this),
    );
    subscribe(
      "challenges/challengeChanged",
      this.onChallengeChanged.bind(this),
    );

    //your TT level!
    this.transcendenceTier = 0;

    //an amount of faith temporarily moved to a praised pool (aka worship)
    this.faith = 0;

    //an amount of converted faith obtained through the faith reset (aka eupyphany)
    this.faithRatio = 0;

    //Progress to generating the next necrocorn.
    //Will usually be a float value between 0 & 1.
    //Whenever this reaches 1, poof! 1 alicorn will be converted into 1 necrocorn.
    this.corruption = 0;
    //Array where each element is a separate bonus/effect/modifier to necrocorn production
    //Additionally, stores important derived values in easily accessible fields
    this.corruptionCached = null;

    this.alicornCounter = 0;

    //the amount of currently active HG buildings (typically refils during reset)
    this.activeHolyGenocide = 0;

    this.zigguratUpgrades = ReligionData.createZigguratUpgrades();
    this.religionUpgrades = ReligionData.createReligionUpgrades();
    this.transcendenceUpgrades = ReligionData.createTranscendenceUpgrades();

    this.effectsBase = {
      kittensKarmaPerMinneliaRatio: 0.0001, //unspent pacts can make karma
      pactNecrocornConsumption: -0.0005,
    };

    this.registerMeta(/*"stackable"*/ false, this.zigguratUpgrades, {
      getEffect: function (bld, effect) {
        if (bld.name == "blackPyramid") {
          return bld.effects
            ? bld.effects[effect] * (bld.getEffectiveValue?.(game) ?? 0)
            : 0;
        }
        return bld.effects ? bld.effects[effect] * (bld.on as number) : 0;
      },
    });
    this.registerMeta("stackable", this.religionUpgrades, null);
    this.registerMeta(/*"stackable"*/ false, this.transcendenceUpgrades, {
      getEffect: function (bld, effectName) {
        const effectValue =
          (bld.effects as Record<string, number>)[effectName] || 0;
        if (bld.name == "holyGenocide") {
          if (effectName == "activeHG") {
            //This one doesn't stack at all.
            return game.religion.activeHolyGenocide;
          }
          return effectValue * game.religion.activeHolyGenocide;
        }
        return effectValue * (bld.on as number);
      },
    });
    this.pactsManager = new PactsManager(game);
    this.registerMeta("stackable", this.pactsManager.pacts, null);
    this.setEffectsCachedExisting();
  }

  onPolicyResearched(name: string) {
    if (name === "radicalXenophobia") {
      this.game.updateCaches();
      const mausoleum = this.getTU("mausoleum");
      mausoleum.calculateEffects?.(mausoleum, this.game);
      this.game.updateCaches();
    } else if (name === "upfrontPayment") {
      this.game.updateCaches();
      for (const pact of this.pactsManager.pacts) {
        pact.calculateEffects(pact, this.game);
      }
      this.game.updateCaches();
      //Upon purchasing this policy, the player must immediately pay the upfront cost for all active Pacts.
      const policy = this.game.science.getPolicy(name);
      const requiredPayment =
        policy.effects["pactNecrocornUpfrontCost"] *
        this.pactsManager.countActivePacts();
      if (requiredPayment > 0) {
        this.game.resPool.addResEvent("necrocorn", -requiredPayment);
        this.game.msg(
          $I("policy.upfrontPayment.payment.complete", [requiredPayment]),
        );
      }
    }
  }

  onReligionUpgradeChanged(name: string) {
    const upgrades = religionUpgradeSensitiveReligionUpgrades[name];
    if (!upgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of upgrades) {
      const upgrade = this.getRU(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  onTranscendenceUpgradeChanged(name: string) {
    const pacts = transcendenceUpgradeSensitivePacts[name];
    if (!pacts) {
      return;
    }
    this.game.updateCaches();
    for (const pactName of pacts) {
      const pact = this.getPact(pactName);
      pact.calculateEffects(pact, this.game);
    }
    this.game.updateCaches();
  }

  onChallengeChanged(name: string) {
    const upgrades = challengeSensitiveZigguratUpgrades[name];
    if (!upgrades) {
      return;
    }
    this.game.updateCaches();
    for (const upgradeName of upgrades) {
      const upgrade = this.getZU(upgradeName);
      upgrade.calculateEffects?.(upgrade, this.game);
    }
    this.game.updateCaches();
  }

  isTranscendenceUpgrade(name: string) {
    return religionUpgradeSensitiveReligionUpgrades.transcendence.includes(
      name as ReligionUpgradeName,
    );
  }

  resetState() {
    this.faith = 0;
    this.corruption = 0;
    this.corruptionCached = null;
    this.transcendenceTier = 0;
    this.faithRatio = 0;

    for (let i = 0; i < this.zigguratUpgrades.length; i++) {
      const zu = this.zigguratUpgrades[i];
      zu.unlocked = zu.defaultUnlocked || false;
      this.resetStateStackable(zu);
    }

    for (let i = 0; i < this.religionUpgrades.length; i++) {
      const ru = this.religionUpgrades[i];
      this.resetStateStackable(ru);
    }

    for (let i = 0; i < this.transcendenceUpgrades.length; i++) {
      const tu = this.transcendenceUpgrades[i];
      tu.unlocked = false;
      this.resetStateStackable(tu);
    }
    this.pactsManager.resetState();
  }

  save(saveData: SaveData) {
    saveData.religion = {
      faith: this.faith,
      corruption: this.corruption,
      faithRatio: this.faithRatio,
      transcendenceTier: this.transcendenceTier,
      activeHolyGenocide: this.activeHolyGenocide,
      necrocornDeficit: this.pactsManager.necrocornDeficit,

      // Duplicated save, for older versions like mobile
      tcratio: this._getTranscendTotalPrice(this.transcendenceTier),
      zu: this.filterMetadata(this.zigguratUpgrades, [
        "name",
        "val",
        "on",
        "unlocked",
      ]),
      ru: this.filterMetadata(this.religionUpgrades, ["name", "val", "on"]),
      tu: this.filterMetadata(this.transcendenceUpgrades, [
        "name",
        "val",
        "on",
        "unlocked",
      ]),
      pact: this.filterMetadata(this.pactsManager.pacts, [
        "name",
        "val",
        "on",
        "unlocked",
      ]),
    };
  }

  load(saveData: SaveData) {
    if (!saveData.religion) {
      return;
    }

    const religionData = saveData.religion;

    this.faith = religionData.faith || 0;
    this.corruption = religionData.corruption || 0;
    this.corruptionCached = null; // Recalculate it later.
    this.faithRatio = religionData.faithRatio || 0;
    this.transcendenceTier = religionData.transcendenceTier || 0;
    this.activeHolyGenocide = religionData.activeHolyGenocide || 0;
    this.pactsManager.necrocornDeficit =
      saveData.religion.necrocornDeficit || 0;

    // Read old save
    if (this.transcendenceTier == 0 && religionData.tcratio > 0) {
      this.transcendenceTier = Math.max(
        0,
        Math.round(
          Math.log(10 * this.game.getUnlimitedDR(religionData.tcratio, 0.1)),
        ),
      );
    }

    this.loadMetadata(
      this.zigguratUpgrades,
      religionData.zu,
      "zigguratUpgrades",
    );
    this.loadMetadata(
      this.religionUpgrades,
      religionData.ru,
      "religionUpgrades",
    );
    this.loadMetadata(
      this.transcendenceUpgrades,
      religionData.tu,
      "transcendenceUpgrades",
    );
    this.loadMetadata(this.pactsManager.pacts, religionData.pact, "pacts");
  }

  /**
   * This function is meant to be called while loading a savefile, AFTER everything has been initialized.
   * In here, we handle matters which require communication with other systems of the game.
   * For example: Properly unlock different game features based on permanent religion upgrades
   */

  afterLoad() {
    //Cryptotheology-based unlock conditions
    for (let i = 0; i < this.transcendenceUpgrades.length; i++) {
      const tu = this.transcendenceUpgrades[i];
      if (
        this.transcendenceTier >= tu.tier &&
        (!tu.evaluateLocks || tu.evaluateLocks(this.game))
      ) {
        tu.unlocked = true;
      }
      if ((tu.val as number) > 0 && tu.unlocks) {
        this.game.unlock(tu.unlocks);
      }
    }
    //necrocorn deficit affecting
    const pacts = this.pactsManager.pacts;
    for (let i = 0; i < pacts.length; i++) {
      pacts[i].calculateEffects(pacts[i], this.game);
    }
    this.getZU("blackPyramid").updateEffects?.(
      this.getZU("blackPyramid"),
      this.game,
    );
    console.log("pactsAdjustment");
    if (
      !this.getPact("fractured").researched &&
      (this.getZU("blackPyramid").val as number) > 0 &&
      (this.game.religion.getTU("mausoleum").val > 0 ||
        this.game.science.getPolicy("radicalXenophobia").researched)
    ) {
      this.game.unlock({
        pacts: [
          "pactOfCleansing",
          "pactOfDestruction",
          "pactOfExtermination",
          "pactOfPurity",
          "pactOfArcane",
          "pactOfChronicler",
        ],
      });
    }
  }

  /**
   * Game rule: If the current number of necrocorns is strictly greater than a certain value,
   * a penalty is applied to necrocorn corruption rate.  This function returns where that threshold is.
   * @return A number in units of necrocorns, intended for use in necrocorn-related calculations
   */

  getExistNecrocornThreshold() {
    return this.game.science.getPolicy("feedingFrenzy").researched ? 1 : 0;
  }

  /**
   * This function does 2 things:
   * (1) It calculates necrocorn production in a way that remembers intermediate values.
   * (2) It keeps information on the names of all the different modifiers, bonuses, etc.
   *     This is the information that will be shown to the player in the production breakdown tooltip.
   *
   * My intent here is to make adding a new bonus as easy as possible.  Instead of having to add it to both
   * the UI code and to the effects calculation code, which may be in different files,
   * it's all contained in one place.
   *
   * If a dev wants to add a new upgrade that grants a necrocorn bonus, all they need to do is to add
   * just a few lines of code to this function specifying the name of the effect & how it's calculated.
   *
   * @param pretendExistNecrocorn bool (optional) There's one specific effect whose value is based on
   *                                   whether or not there are a non-zero number of necrocorns already.
   *                                   If this flag is true, we pretend we have some necrocorns.
   *                                   If false, we pretend we have exactly 0 necrocorns.
   *                                   If this flag is omitted (i.e. left undefined), we will check
   *                                   how many necrocorns the game-state actually has.
   * @return An array.  Each element in the array represents an individual bonus/modifier to necrocorn production.
   *         The point of this array is that the code for the UI can process this array to make it human-readable.
   *
   * Each element in the array is an object with the following 3 keys:
   *	label: string.  What the player will see in the UI as the name for this effect.
   *	value: number.  Has different meaning depending on the behavior field.
   *	behavior: string.  How this effect interacts with the others in the list.  Can have 2 possible values:
   *		"additive" - The value field represents a flat bonus, in units of necrocorns per tick
   *		"multiplicative" - All additive effects before this point will be multiplied by the value
   *
   * But, if all you want are some quick & easy numbers, fear not!  You need not bother with the array elements.
   * The return value will also have an additional numerical field, in addition to being an array.
   *	finalCorruptionPerTick: number.  The TOTAL necrocorn production per tick, after applying ALL modifiers.
   */

  getCorruptionEffects(pretendExistNecrocorn?: boolean) {
    const existNecrocorn =
      pretendExistNecrocorn === undefined
        ? this.game.resPool.get("necrocorn").value >
          this.getExistNecrocornThreshold()
        : pretendExistNecrocorn;
    const effectsList = [] as unknown as CorruptionCache;
    effectsList.finalCorruptionPerTick = 0;
    effectsList.corruptionProdPerTick = 0;
    effectsList.deficitPerTick = 0;
    //effectsList is an ARRAY but it also has properties like an object.  This is intentional.

    //Base production (from Markers, affected by Black Sky Challenge reward)
    if (this.game.resPool.get("alicorn").value > 0) {
      effectsList.push({
        label: $I("res.stack.corruptionFromMarkers"),
        value: this.game.getEffect("corruptionRatio"),
        behavior: "additive",
      });
    }
    //Game rule: Necrocorn production is slower if you have necrocorns already.
    //corruptionBoostRatio reduces this & can eventually turn it into a bonus.
    if (existNecrocorn) {
      const multiplier =
        0.25 * (1 + this.game.getEffect("corruptionBoostRatio"));
      effectsList.push({
        label: $I(
          multiplier < 1
            ? "res.stack.corruptionExistPenalty"
            : "res.stack.religion",
        ),
        value: multiplier,
        behavior: "multiplicative",
      });
    }
    //Black Radiances
    effectsList.push({
      label: $I("res.stack.corruptionSorrowBonus"),
      //30% bls * 20 Radiance should yield ~ 50-75% boost rate which is laughable but we can always buff it
      value:
        1 +
        Math.sqrt(
          this.game.resPool.get("sorrow").value *
            this.game.getEffect("blsCorruptionRatio"),
        ),
      behavior: "multiplicative",
    });
    //Downside of the policy, "Feeding Frenzy"
    effectsList.push({
      label: $I("res.stack.corruptionInterference"),
      value: 1 + this.game.getEffect("necrocornCorruptionInterference"),
      behavior: "multiplicative",
    });

    // >>>here<<< is the place to add new bonuses/modifiers/etc. if the devs want to add more content
    // Just define a label (the i18n string to show to the player, giving this effect a name)
    // Give it a value & either "additive" or "multiplicative" behavior
    // The game will recalculate this once per tick, so you can put in a mathematical formula if you want.

    //Calculation time: Go through every effect & apply them, in order.
    for (let i = 0; i < effectsList.length; i += 1) {
      const effect = effectsList[i];
      switch (effect.behavior) {
        case "additive":
          effectsList.finalCorruptionPerTick += effect.value;
          effectsList.corruptionProdPerTick += effect.value;
          break;
        case "multiplicative":
          effectsList.finalCorruptionPerTick *= effect.value;
          effectsList.corruptionProdPerTick *= effect.value;
          break;
        case "siphoning": //Back in the old days, the Siphoning polcy used to work differently.
          if (effect.value < effectsList.finalCorruptionPerTick) {
            //We can pay siphoned Pacts in full!
            effectsList.finalCorruptionPerTick -= effect.value;
          } else {
            effectsList.deficitPerTick = Math.max(
              effect.value - effectsList.finalCorruptionPerTick,
              0,
            );
            //Shrink so it doesn't consume more than we have from other sources.
            effect.value = effectsList.finalCorruptionPerTick;
            effectsList.finalCorruptionPerTick = 0;
          }
          //Leave effectsList.corruptionProdPerTick unchanged.
          //Flip value from positive to negative & mark as "additive"
          effect.value *= -1;
          effect.behavior = "additive";
          break;
      }
    }
    return effectsList;
  }

  /**
   * Gets the amount of necrocorns corrupted per tick.
   * @param pretendExistNecrocorn boolean (optional) --If omitted, checks the game-state we're actually in right now.
   */

  getCorruptionPerTick(pretendExistNecrocorn?: boolean) {
    //Recalculate if needed, grab cached value if we can
    if (typeof pretendExistNecrocorn === "boolean" || !this.corruptionCached) {
      return this.getCorruptionEffects(pretendExistNecrocorn)
        .finalCorruptionPerTick;
    }
    return this.corruptionCached.finalCorruptionPerTick;
  }

  update() {
    if (
      this.game.resPool.get("faith").value > 0 ||
      (this.game.challenges.isActive("atheism") &&
        this.game.bld.get("ziggurat").val > 0)
    ) {
      //Re-render when the tab first becomes visible (e.g. right after the first priest
      // produces faith) so it appears immediately instead of on the player's next action.
      //Guarded so we only render on the hidden->visible transition, not every tick.
      if (!this.game.religionTab.visible) {
        this.game.religionTab.visible = true;
        this.game.render();
      }
    }

    //safe switch for a certain type of pesky bugs with conversion
    if (isNaN(this.faith)) {
      this.faith = 0;
    }

    if (!this.game.challenges.isActive("atheism")) {
      const solarRevolution = this.getRU("solarRevolution");
      solarRevolution.calculateEffects?.(solarRevolution, this.game);
    }

    //Update cached corruption-related values (only once per tick!)
    this.corruptionCached = this.getCorruptionEffects();

    const alicorns = this.game.resPool.get("alicorn");
    if (alicorns.value > 0) {
      this.corruption += this.getCorruptionPerTick();
    } else {
      this.corruption = 0;
    }

    if (this.corruption >= 1) {
      const corrupted = this.corruptNecrocorns();
      if (corrupted > 0) {
        this.game.msg(
          $I("religion.msg.corruption"),
          "important",
          "alicornCorruption",
        );
      }
    }

    if (this.game.calendar.day >= 0) {
      this.triggerOrderOfTheVoid(1);
    }
  }

  fastforward(daysOffset: number) {
    const times = daysOffset * this.game.calendar.ticksPerDay;
    //safe switch for a certain type of pesky bugs with conversion
    if (isNaN(this.faith)) {
      this.faith = 0;
    }

    // calculate percentage of days in paradox by floor of which reduce days
    // this is partially duplicating calendar.js fastForward which might need revisiting in the future
    // TODO: test/necrocorns.test.js for necrocornFastForward
    const temporalParadoxChance = this.game.getEffect("temporalParadoxChance");
    if (temporalParadoxChance > 0) {
      let daysInParadox = 10 + this.game.getEffect("temporalParadoxDay");
      const daysBetweenParadox =
        daysInParadox + 100 * Math.max(1, 1 / temporalParadoxChance);
      const percentTimeInParadox = daysInParadox / daysBetweenParadox;

      daysInParadox = Math.floor(daysOffset * percentTimeInParadox);
      daysOffset -= daysInParadox;
    }

    this.necrocornFastForward(daysOffset, times);

    this.triggerOrderOfTheVoid(times);
  }

  /**
   * If the necrocorn corruption progress has reached 100%, convert alicorns into necrocorns at a 1:1 ratio.
   * If the Siphoning policy is active, these necrocorns are immediately used to repay debt.
   * Otherwise, the player gets to keep them.
   * If there are not enough alicorns, the corruption progress remains at 100%.
   * @return The number of necrocorns gained from this.  (Necrocorns spent to pay debt due to Siphoning don't count.  We only count necrocorns if the player gets to keep them.)
   */

  corruptNecrocorns() {
    const alicorns = this.game.resPool.get("alicorn");
    // Prevents alicorn count to fall to 0, which would stop the per-tick generation
    const maxAlicornsToCorrupt = Math.ceil(alicorns.value) - 1;
    let alicornsToCorrupt = Math.floor(
      Math.min(this.corruption, maxAlicornsToCorrupt),
    );
    let debtToPay = this.game.getEffect("repayDebtOnNecrocornGeneration")
      ? Math.floor(this.pactsManager.necrocornDeficit)
      : 0;
    if (alicornsToCorrupt > 0) {
      this.corruption -= alicornsToCorrupt;
      alicorns.value -= alicornsToCorrupt;
      if (debtToPay > 0) {
        //Instead of generating necrocorns, pay back debt.
        debtToPay = Math.min(debtToPay, alicornsToCorrupt);
        this.pactsManager.necrocornDeficit -= debtToPay;
        alicornsToCorrupt -= debtToPay;
        this.game.msg(
          debtToPay == 1
            ? $I("religion.msg.siphoned.one")
            : $I("religion.msg.siphoned.many", [debtToPay]),
          null,
          "alicornCorruption",
        );
      }
      this.game.resPool.get("necrocorn").value += alicornsToCorrupt;
      this.game.upgrade({
        zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"],
      });
    }
    if (this.corruption >= 1) {
      this.corruption = 1;
    }
    return alicornsToCorrupt;
  }

  /**
   * Internal helper function
   * Makes assumptions: We have Siphoning Policy, we'll never run out of alicorns to corrupt.
   * This implementation is designed to properly handle the edge case where Siphoning might prevent
   * us from generating a necrocorn & transitioning from below to above the threshold.
   * TODO: Write a test suite to ensure it works properly
   * It might be theoretically possible to complete this by simulating a max of 3 points, rather than looping.
   */

  _necrocornsNaiveFastForward_withSiphoning(daysOffset: number, times: number) {
    //Normally, the number of ticks per day is a well-defined constant
    // (but could change in the future due if redshift paradox handling gets changed)
    const TICKS_PER_DAY = times / daysOffset;
    //Nonnegative number, in units of necrocorns per tick:
    const avgDebtPerTick =
      -this.game.getEffect("necrocornPerDay") / TICKS_PER_DAY; //game.getEffect returns a NEGATIVE NUMBER if we have active Pacts
    const corruptionBefore = this.corruption;
    const debtBefore = this.pactsManager.necrocornDeficit;
    const threshold = this.getExistNecrocornThreshold();
    const necrocornRes = this.game.resPool.get("necrocorn"); //Resource object
    const corruptionPerTickUnpenalized = this.getCorruptionPerTick(
      false /*pretendExistNecrocorn*/,
    );
    const corruptionPerTickPenalized = this.getCorruptionPerTick(
      true /*pretendExistNecrocorn*/,
    );

    //---------------------- Calculate # of ticks to spend above/below threshold ----------------------//

    //How many ticks we'll get of necrocorn production while <= the threshold:
    let ticksUnpenalized = 0;
    if (necrocornRes.value <= threshold && times > 0) {
      //Calculate when we'll reach threshold--but due to debt, it effectively moves!
      //Number of necrocorns we *would* need to generate to surpass threshold
      // if debt were always zero...
      const BASEnecrocornsToPassThreshold =
        1 + Math.floor(threshold - necrocornRes.value);

      //We'll perform this in a number of steps
      let tryNumber = BASEnecrocornsToPassThreshold;
      let ticksElapsed = 0;
      while (ticksElapsed < times) {
        //Let's project into the future, after we've generated tryNumber necrocorns.
        //Then we'll see how many more *additional* necrocorns we need in order to pay for the debt we would've accumulated by that time
        //Then we update tryNumber
        //STOP when we either run out of time OR we find a tryNumber that's enough
        ticksElapsed = Math.ceil(
          (tryNumber - corruptionBefore) / corruptionPerTickUnpenalized,
        );
        const projectedDebt = debtBefore + ticksElapsed * avgDebtPerTick; //Amount of debt we'd have at this point in time
        const targetNecrocorns =
          BASEnecrocornsToPassThreshold + Math.floor(projectedDebt); //How many necrocorns we WANT to have made by this time

        /*Debug info
				console.log("By the time we generate " + tryNumber + " necrocorns, it'll have taken " +
					"us " + ticksElapsed + " ticks.\nBy this time, our current amount of necrocorn " +
					"debt will have increased to " + projectedDebt + ", so the effective threshold " +
					"has moved to " + targetNecrocorns + " necrocorns."); //*/

        if (tryNumber >= targetNecrocorns) {
          break;
        } else {
          //This method of making multiple steps may be inefficient
          //Ideally, we could find a way to do this in 3 steps or less
          tryNumber = targetNecrocorns;
          if (
            avgDebtPerTick >= corruptionPerTickUnpenalized &&
            tryNumber > (BASEnecrocornsToPassThreshold + debtBefore) * 2
          ) {
            //We are clearly not getting any closer to an answer.
            //This means we will NEVER reach the threshold from where we currently are.
            tryNumber = Infinity;
            break;
          }
        }
      }
      //By now, we've found a solution--either tryNumber contains the exact number of necrocorns
      // we need in order to reach the effective threshold, or tryNumber is larger than the number
      // of necrocorns we'll produce in the time period we're calculating.
      ticksElapsed = Math.ceil(
        (tryNumber - corruptionBefore) / corruptionPerTickUnpenalized,
      );
      ticksUnpenalized = ticksElapsed;
      if (ticksUnpenalized < 0) {
        ticksUnpenalized = 0;
      } //This would happen if we're above the threshold already.
      if (ticksUnpenalized > times) {
        ticksUnpenalized = times;
      } //This would happen if we are fast-forwarding for a very short duration only
      //So, by now we should have found the correct numbers, or we passed the edge.
    }
    //How many ticks we'll get of necrocorn production while > the threshold:
    const ticksPenalized = times - ticksUnpenalized;
    let daysUnpenalized = Math.floor(ticksUnpenalized / TICKS_PER_DAY);
    if (isNaN(daysUnpenalized)) {
      //Sanity check
      daysUnpenalized = 0;
    }
    const daysPenalized = daysOffset - daysUnpenalized;

    /*Debug info, so you can check my math:
		console.log("ReligionManager#necrocornsNaiveFastForward for a total of " + daysOffset + " days, corresponding to " + times +
			" ticks:\nWe are currently at " + necrocornRes.value + " necrocorns, & the threshold is at " +
			threshold + " necrocorns.\n> " + daysUnpenalized + " days (" + ticksUnpenalized + " ticks) are at base production rate (" +
			corruptionPerTickUnpenalized + " necrocorn/tick),\n> the remaining " + daysPenalized + " days (" + ticksPenalized +
			" ticks) are penalized (" + corruptionPerTickPenalized + " necrocorn/tick).");//*/

    //Alright, we'll do this in 2 stages.  First we do unpenalized, then we do penalized.
    //Within each stage, we do Pact upkeep first, then corruption.
    if (daysUnpenalized > 0) {
      this.pactsManager.necrocornConsumptionDays(daysUnpenalized);
    }
    if (ticksUnpenalized > 0) {
      this.corruption += corruptionPerTickUnpenalized * ticksUnpenalized;
      this.corruptNecrocorns();
    }
    //Penalized:
    if (daysPenalized > 0) {
      this.pactsManager.necrocornConsumptionDays(daysPenalized);
    }
    if (ticksPenalized > 0) {
      if (necrocornRes.value <= threshold) {
        console.warn(
          "Logic error: We should not be producing necrocorns at the unpenalized rate right now!",
        );
      }
      this.corruption += corruptionPerTickPenalized * ticksPenalized;
    }

    /*Debug info, so you can check my math:
		console.log("After simulating " + daysPenalized + " days (" + ticksPenalized + " ticks), we have:\n> " +
			necrocornRes.value + " necrocorns (compare to a threshold of " + threshold + ")\n> " +
			this.pactsManager.necrocornDeficit + " debt\n> " + this.corruption + " leftover corruption.\n" +
			"Finished ReligionManager#necrocornsNaiveFastForward for a total of " + daysOffset + " days, corresponding to " + times +
			" ticks.");//*/
    this.corruptNecrocorns();
  }

  /**
   * Internal helper function.
   * Makes assumptions: We don't have Siphoning Policy, we'll never run out of alicorns to corrupt.
   * Does NOT handle the edge case where consumption could take us from above to below the threshold.
   * TODO: Write a test suite to ensure it works
   */

  _necrocornsNaiveFastForward_withoutSiphoning(
    daysOffset: number,
    times: number,
  ) {
    const _corruptionBefore = this.corruption;
    const threshold = this.getExistNecrocornThreshold();
    //Number of necrocorns we had at the start:
    const necrocornsBefore = this.game.resPool.get("necrocorn").value;
    const corruptionPerTickUnpenalized = this.getCorruptionPerTick(
      false /*pretendExistNecrocorn*/,
    );
    if (corruptionPerTickUnpenalized > 0) {
      //Avoid divide-by-zero errors
      const corruptionPerTickPenalized = this.getCorruptionPerTick(
        true /*pretendExistNecrocorn*/,
      );
      //Number of necrocorns we need to generate in order to surpass the threshold
      const necrocornsToPassThreshold =
        1 + Math.floor(threshold - necrocornsBefore);
      //How many ticks we'll get of necrocorn production while <= the threshold:
      let ticksUnpenalized = Math.ceil(
        (necrocornsToPassThreshold - this.corruption) /
          corruptionPerTickUnpenalized,
      );
      if (ticksUnpenalized < 0) {
        ticksUnpenalized = 0;
      } //This would happen if we're above the threshold already.
      if (ticksUnpenalized > times) {
        ticksUnpenalized = times;
      } //This would happen if we are fast-forwarding for a very short duration only
      //How many ticks we'll get of necrocorn production while > the threshold:
      const ticksPenalized = times - ticksUnpenalized;

      this.corruption +=
        corruptionPerTickUnpenalized * ticksUnpenalized +
        corruptionPerTickPenalized * ticksPenalized;
    }

    /*Debug info, so you can check my math:
		console.log("ReligionManager#necrocornsNaiveFastForward for a total of " + daysOffset + " days, corresponding to " + times +
			" ticks:\nWe are currently at " + necrocornsBefore + " necrocorns, & the threshold is at " +
			threshold + " necrocorns.\nWe need to produce " + necrocornsToPassThreshold + " necrocorns to pass the threshold.\n> " + ticksUnpenalized + " ticks are at base production rate (" +
			corruptionPerTickUnpenalized + " necrocorn/tick),\n> the remaining " + ticksPenalized +
			" ticks are penalized (" + corruptionPerTickPenalized + " necrocorn/tick).\nWe started at " +
			corruptionBefore + " corruption; we ended at " + this.corruption + " corruption (increase of " +
			(this.corruption - corruptionBefore) + ").");//*/

    this.corruptNecrocorns();
    //------------------------- Pacts consume necrocorns/accumulate debt -------------------------
    this.pactsManager.necrocornConsumptionDays(daysOffset);
  }

  /**
   * A naive function for calculating how the amount of necrocorns evolves over time.
   * It's inaccurate because it calculates all necrocorn production & all consumption in single chunks.
   * It doesn't take into account the fact that, without Siphoning, necrocorns are consumed continuously,
   * which could cause us to fall below the threshold & start generating necrocorns faster all of a sudden.
   * This DOES take into account how debt increases continuously over time if the player has Siphoning.
   * It also doesn't take into account what happens if the player runs out of alicorns partway through.
   * @param daysOffset number The number of days that elapse (used to calculate Pact consumption)
   * @param times number The number of ticks that elapse (used to calculate corruption)
   */

  necrocornsNaiveFastForward(daysOffset: number, times: number) {
    const alicorns = this.game.resPool.get("alicorn");
    if (alicorns.value > 0) {
      //We can corrupt necrocorns
      if (this.game.getEffect("repayDebtOnNecrocornGeneration")) {
        this._necrocornsNaiveFastForward_withSiphoning(daysOffset, times);
      } else {
        this._necrocornsNaiveFastForward_withoutSiphoning(daysOffset, times);
      }
    } else {
      //No alicorns, so we can't corrupt necrocorns...but we must still pay for Pacts
      this.pactsManager.necrocornConsumptionDays(daysOffset);
    }
  }

  /**
   * A function for calculating how the amount of necrocorns evolves over time.
   * Markers corrupt alicorns into necrocorns, & Pacts consume necrocorns.
   * This is better than the naive version because it deals with edge cases.
   * @param daysOffset number The number of days that elapse (used to calculate Pact consumption)
   * @param times number The number of ticks that elapse (used to calculate corruption)
   */

  necrocornFastForward(days: number, times: number) {
    //The idea is that necrocornsNaiveFastForward is accurate unless one of the following occurs:
    // (1) We continuously consume necrocorns & it causes us to transition from *above* to *below* the "exist-necrocorn threshold."
    //So, the plan is that we'll use the naive solution until we hit one of the above edge cases, fix the edge case, then continue onwards.
    const threshold = this.getExistNecrocornThreshold();
    const necrocornRes = this.game.resPool.get("necrocorn"); //Resource object
    const necrocornPerDay = this.game.getEffect("necrocornPerDay"); //This is a NEGATIVE NUMBER if we have active Pacts
    const continuouslyConsumeNecrocorns = !this.game.getEffect(
      "repayDebtOnNecrocornGeneration",
    );
    //Normally, the number of ticks per day is a well-defined constant--but this might not be the case in the future if redshift paradox handling gets changed.
    const ticksPerDay = times / days;

    //Set up a loop!
    //All variables defined above this point are CONSTANT within the loop.
    for (
      let daysRemaining = days, timesRemaining = times, i = 0;
      daysRemaining > 0 || timesRemaining > 0;
      i++
    ) {
      //Calculate the projected amount of time until we hit edge case #1:
      let daysUntilWeHitEdgeCase1 = 0;
      if (continuouslyConsumeNecrocorns && necrocornPerDay < 0) {
        if (necrocornRes.value > threshold) {
          const consumptionRate =
            -necrocornPerDay *
            this.pactsManager.getNecrocornDeficitConsumptionModifier(); //Positive value, in units of necrocorn/day
          daysUntilWeHitEdgeCase1 = Math.ceil(
            (necrocornRes.value - threshold) / consumptionRate,
          );
        } else {
          //We'll need to check for edge case #1 again after we go above the threshold
          const ticksUntilReachThreshold = Math.ceil(
            (1 + Math.floor(threshold - necrocornRes.value) - this.corruption) /
              this.getCorruptionPerTick(false /*we are below threshold*/),
          );
          daysUntilWeHitEdgeCase1 = Math.ceil(
            ticksUntilReachThreshold / ticksPerDay,
          );
        }
      } else {
        //We are in a situation where edge case #1 cannot happen
        daysUntilWeHitEdgeCase1 = Infinity;
      }

      if (isNaN(daysUntilWeHitEdgeCase1)) {
        //Sanity check
        daysUntilWeHitEdgeCase1 = Infinity;
      }
      //Alright, now how many do we simulate?
      const daysToSimulate = Math.min(daysRemaining, daysUntilWeHitEdgeCase1);
      let timesToSimulate = Math.min(
        Math.ceil(daysToSimulate * ticksPerDay),
        timesRemaining,
      );
      if (daysToSimulate < 1) {
        //If we sim 0 days, let's use up all remaining ticks at once.
        timesToSimulate = timesRemaining;
      }
      this.necrocornsNaiveFastForward(daysToSimulate, timesToSimulate);
      daysRemaining -= daysToSimulate;
      timesRemaining -= timesToSimulate;
    }
  }

  // Converts the equivalent of 10 % (improved by Void Resonators) of produced faith, but with only a quarter of apocrypha bonus

  triggerOrderOfTheVoid(numberOfTicks: number) {
    if (this.game.prestige.getPerk("voidOrder").researched) {
      const convertedFaith =
        numberOfTicks *
        this.game.calcResourcePerTick("faith") *
        0.1 *
        (1 + this.game.getEffect("voidResonance"));
      this.faith += convertedFaith * (1 + this.getApocryphaBonus() / 4);
    }
  }

  getZU(
    name: "marker" | "blackPyramid",
  ): ZigguratUpgradeMetadata & { getEffectiveValue(game: GamePage): number };
  getZU(name: ZigguratUpgradeName): ZigguratUpgradeMetadata;
  getZU(name: string): ZigguratUpgradeMetadata | undefined;
  getZU(name: string) {
    return this.getMeta(name, this.zigguratUpgrades);
  }

  getRU(name: ReligionUpgradeName): ReligionUpgradeMetadata;
  getRU(name: string): ReligionUpgradeMetadata | undefined;
  getRU(name: string) {
    return this.getMeta(name, this.religionUpgrades);
  }

  getTU(name: TranscendenceUpgradeName): RowState<TranscendenceUpgradeMetadata>;
  getTU(name: string): TranscendenceUpgradeMetadata | undefined;
  getTU(name: string) {
    return this.getMeta(name, this.transcendenceUpgrades);
  }

  getPact(name: PactName): Pact;
  getPact(name: string): Pact | undefined;
  getPact(name: string) {
    return this.getMeta(name, this.pactsManager.pacts);
  }

  /**
   * Checks if the player has unlocked the ability to sacrifice unicorns to gain unicorn tears.
   * @return boolean
   */

  getHasUnlockedUnicornSacrifice() {
    return (
      this.game.religionTab.visible && this.game.bld.get("ziggurat").on > 0
    );
  }

  /**
   * Calculates the max number of batches of a conversion the player can afford.
   * If the gained resource has a storage cap (such as during a Unicorn Tears
   * Challenge), it won't go farther than 1 batch above that cap.
   * @param conversion object	The conversion descriptor to price out
   * @return A nonnegative integer
   */

  /**
   * Performs a conversion along with handling all side effects.
   * Returns true if we succeed (& the game-state is affected), false otherwise (& no side effects happen)
   * @param conversion object	The conversion descriptor to perform
   * @param amt number	How many batches to convert
   */

  _convert(
    cost: ResourceConversionCost,
    amt: number,
    log: ResourceConversionLog,
  ): boolean {
    // Save references to values we'll use a lot:
    // "res from" refers to the resource consumed by the transform action
    // "res to" refers to the resource produced by the transform action
    const resFromName = cost.spendResName;
    const resToName = cost.gainResName;
    const resFromObj = this.game.resPool.get(resFromName); // Reference to the resource object
    const resToObj = this.game.resPool.get(resToName);

    const priceCount = cost.spendResVal * amt;
    if (priceCount > resFromObj.value) {
      return false;
    }

    const attemptedGainCount = cost.gainPerBatch * amt;

    this.game.resPool.addResEvent(resFromName, -priceCount);

    // Gain the resource & remember the amount we gained, taking into account resource storage limits:
    const actualGainCount = this.game.resPool.addResEvent(
      resToName,
      attemptedGainCount,
    );

    // Amount of the resource we failed to gain because we hit the cap:
    let overcap = attemptedGainCount - actualGainCount;
    if (!resToObj.maxValue) {
      // Having a falsy maxValue is the game engine's way of saying it's uncapped.
      overcap = 0;
    }
    if (
      actualGainCount == 0 &&
      attemptedGainCount > 0 &&
      resToObj.value / attemptedGainCount > 1e15
    ) {
      // We are in territory where overcap will be triggered due to floating-point precision limits.
      overcap = 0;
    }

    if (overcap > 0.001) {
      // Don't trigger from floating-point errors
      const pollutionRate = this.game.getEffect(
        "cathPollutionPerTearOvercapped",
      );
      if (pollutionRate && resToName == "tears") {
        // Avoid possible Infinity * 0 = NaN
        // Tears evaporate into a smoky substance
        this.game.bld.cathPollution += overcap * pollutionRate;
      }
      // Optional parameter to display a message when we overcap:
      if (typeof log.overcapMsgID === "string") {
        this.game.msg(
          $I(log.overcapMsgID, [this.game.getDisplayValueExt(overcap)]),
          "",
          log.logfilterID,
          true /*noBullet*/,
        );
      }
    }

    const descriptiveStrings = [
      this.game.getDisplayValueExt(priceCount),
      resFromObj.title,
      this.game.getDisplayValueExt(actualGainCount),
      resToObj.title,
    ];
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.id,
      {
        action: "refine",
        resFrom: resFromName,
        resTo: resToName,
        valFrom: priceCount,
        valTo: actualGainCount,
      },
      $I("ui.undo.religion.refine", descriptiveStrings),
    );

    this.game.msg(
      $I(log.logTextID, [
        this.game.getDisplayValueExt(priceCount),
        this.game.getDisplayValueExt(actualGainCount),
      ]),
      "",
      log.logfilterID,
    );

    return true;
  }

  getSolarRevolutionRatio() {
    const uncappedBonus = this.getRU("solarRevolution").on
      ? this.game.getUnlimitedDR(this.faith, 1000) / 100
      : 0;
    return (
      this.game.getLimitedDR(
        uncappedBonus,
        10 +
          this.game.getEffect("solarRevolutionLimit") +
          (this.game.challenges.getChallenge("atheism").researched
            ? this.game.religion.transcendenceTier
            : 0),
      ) *
      (1 +
        this.game.getEffect(
          "faithSolarRevolutionBoost",
        )) /*(LDR specified in challenges.js)*/
    );
  }

  getApocryphaBonus() {
    return this.game.getUnlimitedDR(this.faithRatio, 0.1) * 0.1;
  }

  getHGScalingBonus() {
    //TODO: test this
    const scalingRatio = this.game.getEffect("simScalingRatio");
    if (!scalingRatio /*|| !this.game.village.maxKittensRatioApplied*/) {
      return 1;
    }

    return (
      (1 /
        (1 +
          this.game.getLimitedDR(this.game.getEffect("maxKittensRatio"), 1))) *
      (1 + scalingRatio)
    );
  }

  /**
   * Sacrifices as many unicorns as we need to generate the desired quantity of unicorn tears.
   * If we cannot afford them all, sacrifices the amount we can.
   * @param tearsToGenerate number
   */

  sacrificeUnicornsToTarget(tearsToGenerate: number) {
    // 2500 unicorns buy one tear per ziggurat level
    const cost: ResourceConversionCost = {
      spendResName: "unicorns",
      spendResVal: 2500,
      gainResName: "tears",
      gainPerBatch: this.game.bld.get("ziggurat").on,
    };
    const numSacrifices = Math.min(
      Math.ceil(tearsToGenerate / cost.gainPerBatch),
      this.game.fulfillment.getAffordableAmount(cost),
    );
    const didWeSacrifice = this._convert(cost, numSacrifices, {
      overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
      logTextID: "religion.sacrificeBtn.sacrifice.msg",
      logfilterID: "unicornSacrifice",
    });
    if (didWeSacrifice) {
      (this.game.stats.getStat("unicornsSacrificed") as Stat).val +=
        cost.spendResVal * numSacrifices;
    }
  }

  turnHGOff() {
    const self = this;
    this.game.ui.confirm("", $I("turnHGOff.confirmation.msg"), function () {
      self.activeHolyGenocide = 0;
      self.getTU("holyGenocide").on = 0;
    });
  }

  praise() {
    const faith = this.game.resPool.get("faith");
    const worshipGainedAmt = faith.value * (1 + this.getApocryphaBonus()); //starting up from 100% ratio will work surprisingly bad
    this.faith += worshipGainedAmt;
    this.faith = Math.min(this.faith, Number.MAX_VALUE);
    this.game.msg(
      $I("religion.praise.msg", [
        this.game.getDisplayValueExt(faith.value, false, false, 0),
      ]),
      "",
      "faith",
    );
    //Here we go, trying to make more game actions reversible
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.id,
      {
        action: "praise",
        faithSpent: faith.value,
        worshipGained: worshipGainedAmt,
      },
      $I("ui.undo.religion.praise", [
        this.game.getDisplayValueExt(worshipGainedAmt),
      ]),
    );
    faith.value = 0.0001; //have a nice autoclicking
  }

  getApocryphaResetBonus(bonusRatio: number) {
    //100% Bonus per Transcendence Level
    if (this.getRU("transcendence").on) {
      bonusRatio *= Math.pow(1 + this.transcendenceTier, 2);
    }
    return (this.faith / 100000) * 0.1 * bonusRatio;
  }

  resetFaith(bonusRatio: number, withConfirmation?: boolean) {
    const worshipBefore = this.faith;
    const epiphanyBefore = this.faithRatio;
    if (withConfirmation && !this.game.opts.noConfirm) {
      const self = this;
      this.game.ui.confirm(
        "",
        $I("religion.adore.confirmation.msg"),
        function () {
          self._resetFaithInternal(bonusRatio);
        },
      );
    } else {
      this._resetFaithInternal(bonusRatio);
    }
    const _worshipAfter = this.faith;
    const epiphanyAfter = this.faithRatio;

    //Here we go, trying to make more game actions reversible
    const undo = this.game.registerUndoChange();
    undo.addEvent(
      this.id,
      {
        action: "adore",
        worshipBefore: worshipBefore,
        epiphanyGained: epiphanyAfter - epiphanyBefore,
      },
      $I("ui.undo.religion.adore"),
    );
  }

  _resetFaithInternal(bonusRatio: number) {
    const ttPlus1 =
      (this.game.religion.getRU("transcendence").on
        ? this.game.religion.transcendenceTier
        : 0) + 1;
    this.faithRatio += (this.faith / 1000000) * ttPlus1 * ttPlus1 * bonusRatio;
    this.faithRatio = Math.min(this.faithRatio, Number.MAX_VALUE);
    this.faith = 0.01;
  }

  transcend() {
    const religion = this.game.religion;
    if (!religion.getRU("transcendence").on) {
      return; // :3
    }

    const game = this.game;
    game.ui.confirm(
      $I("religion.transcend.confirmation.title"),
      $I("religion.transcend.confirmation.msg"),
      function () {
        //Transcend one Level at a time
        const needNextLevel = religion._getTranscendNextPrice();

        if (religion.faithRatio > needNextLevel) {
          religion.faithRatio -= needNextLevel;
          religion.transcendenceTier += 1;

          //In the future, we might add more things that care about Transcendence Tier.
          game.calculateAllEffects();
          if (
            game.getFeatureFlag("MAUSOLEUM_PACTS") &&
            game.religion.getTU("mausoleum").val
          ) {
            const blackPyramid = game.religion.getZU("blackPyramid");
            blackPyramid.cashPreDeficitEffects?.(game);
          }
          game.msg(
            $I("religion.transcend.msg.success", [religion.transcendenceTier]),
          );
        } else {
          game.msg(
            $I("religion.transcend.msg.failure", [
              game.toDisplayPercentage(
                religion.faithRatio / needNextLevel,
                2,
                true,
              ),
            ]),
          );
        }
      },
    );
  }

  _getTranscendTotalPrice(tier: number) {
    return this.game.getInverseUnlimitedDR(Math.exp(tier) / 10, 0.1);
  }

  _getTranscendNextPrice() {
    return (
      this._getTranscendTotalPrice(this.transcendenceTier + 1) -
      this._getTranscendTotalPrice(this.transcendenceTier)
    );
  }

  unlockAll() {
    for (const i in this.religionUpgrades) {
      this.religionUpgrades[i].unlocked = true;
      this.religionUpgrades[i].researched = true;
    }

    for (const i in this.zigguratUpgrades) {
      this.zigguratUpgrades[i].unlocked = true;
    }

    for (const i in this.transcendenceUpgrades) {
      this.transcendenceUpgrades[i].unlocked = true;
    }

    for (const i in this.pactsManager.pacts) {
      this.pactsManager.pacts[i].unlocked = true;
    }

    this.faith = 1000000;
    this.transcendenceTier = 25;

    this.game.msg("All religion upgrades are unlocked!");
  }

  undo(data: {
    action: string;
    metaId: string;
    val: number;
    resFrom: ResourceName;
    resTo: ResourceName;
    valFrom: number;
    valTo: number;
    worshipGained: number;
    faithSpent: number;
    worshipBefore: number;
    epiphanyGained: number;
  }): void {
    const resPool = this.game.resPool;
    if (data.action == "refine") {
      /*
			  undo.addEvent(this.game.religion.id, {
				action:"refine",
				resFrom: model.prices[0].name,
				resTo: this.controllerOpts.gainedResource,
				valFrom: priceCount,
				valTo: actualGainCount
			*/
      const resConverted = resPool.get(data.resTo);
      /*
				if you still have refined resources, roll them back
				of course the correct way would be to call addResEvent(data.resTo, -data.valTo), 
				find out actual remaining value
				and refund it proportionally, but I am to lazy to code it in 
			*/
      if (resConverted.value >= data.valTo) {
        const actualAmountRecovered = resPool.addResEvent(
          data.resFrom,
          data.valFrom,
        );
        resPool.addResEvent(data.resTo, -data.valTo);
        const resRefunded = resPool.get(data.resFrom);
        if (actualAmountRecovered == data.valFrom) {
          //I dunno about this--this message contains no new information that isn't already displayed.
          //this.game.msg($I("religion.undo.refine.complete", [this.game.getDisplayValueExt(actualAmountRecovered), (resRefunded.title || resRefunded.name)]), null, "undo", true /*noBullet*/);
        } else {
          //This would occur, for instance, if the player un-sacrificed unicorns during a Unicorn Tears Challenge.
          this.game.msg(
            $I("religion.undo.refine.incomplete", [
              this.game.getDisplayValueExt(actualAmountRecovered),
              resRefunded.title || resRefunded.name,
            ]),
            "important",
            "undo",
            true /*noBullet*/,
          );
        }
      }
    } else if (data.action === "praise") {
      if (this.faith >= data.worshipGained) {
        this.faith -= data.worshipGained;
        const amtRecovered = resPool.addResEvent("faith", data.faithSpent);
        if (amtRecovered > 0) {
          this.game.msg(
            $I("religion.undo.praise.regained", [
              this.game.getDisplayValueExt(amtRecovered),
            ]),
            null,
            "undo",
            true /*noBullet*/,
          );
        } else {
          //This would happen, for example, if the player had such high faith production that it was capped already
          this.game.msg(
            $I("religion.undo.praise.nogain"),
            "important",
            "undo",
            true /*noBullet*/,
          );
        }
      } else {
        //This would happen, for example, if the player had adored the galaxy immediately after praising.
        this.game.msg(
          $I("religion.undo.praise.failure"),
          "alert",
          "undo",
          true /*noBullet*/,
        );
      }
    } else if (data.action === "adore") {
      if (this.faithRatio >= data.epiphanyGained) {
        this.faithRatio -= data.epiphanyGained;
        this.faith = data.worshipBefore;
        this.game.msg(
          $I("religion.undo.adore.regained", [
            this.game.getDisplayValueExt(data.worshipBefore),
          ]),
          null,
          "undo",
          true /*noBullet*/,
        );
      } else {
        //This would happen, for example, if the player had transcended immediately after adoring the galaxy.
        this.game.msg(
          $I("religion.undo.adore.failure"),
          "alert",
          "undo",
          true /*noBullet*/,
        );
      }
    } else if (data.action === "buildZU") {
      //This process requires 2 things: the controller & the model.
      const bld = this.getZU(data.metaId as ZigguratUpgradeName);
      const props = {
        //Essential for obtaining the model correctly.
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
        controller: new ZigguratBtnController(this.game),
      };
      const model = props.controller.fetchModel(props); //We need the model to actually change the data of the building
      model.refundPercentage = 1.0; //full refund for undo
      props.controller.sellInternal(
        model,
        (model.metadata.val as number) - data.val,
        false /*requireSellLink*/,
      );
    } else if (data.action === "buildRU") {
      const bld = this.getRU(data.metaId as ReligionUpgradeName);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
        controller: new OrderOfTheSunBtnController(this.game),
      };
      const model = props.controller.fetchModel(props);
      model.refundPercentage = 1.0; //full refund for undo
      props.controller.sellInternal(
        model,
        (model.metadata.val as number) - data.val,
        false /*requireSellLink*/,
      );
    } else if (data.action === "sellRU") {
      const bld = this.getRU(data.metaId as ReligionUpgradeName);
      const props = {
        id: bld.name,
        name: bld.label,
        description: bld.description,
        building: bld.name,
        controller: new OrderOfTheSunBtnController(this.game),
      };
      const model = props.controller.fetchModel(props);

      //The meat of the function: un-sell the buildings.
      //Since buildings are sold for a 50% refund, we need to un-refund everything
      for (let i = 0; i < data.val; i += 1) {
        props.controller.incrementValue(model);
        props.controller.payPriceForUndoRefund(model);
      }
      this.game.render();
    } else if (data.action === "buyPact") {
      if (this.getPact("fractured").on) {
        //should fail if fractured
        this.game.msg(
          $I("religion.undo.buy.pact.fractured"),
          "alert",
          "undo",
          true /*noBullet*/,
        );
      } else {
        const pact = this.getPact(data.metaId as PactName);
        const props = {
          id: pact.name,
          name: pact.label,
          description: pact.description,
          building: pact.name,
          controller: new PactsBtnController(this.game),
        };
        const model = props.controller.fetchModel(props);
        model.refundPercentage = 1.0; //full refund for undo
        props.controller.sellInternal(
          model,
          (model.metadata.val as number) - data.val,
          false /*requireSellLink*/,
        );

        //Un-incur necrocorn debt:
        if (
          !model.metadata.notAddDeficit &&
          this.game.getEffect("pactNecrocornUpfrontCost") <= 0
        ) {
          //(Necrocorn debt is not incurred if "pactNecrocornUpfrontCost" is positive)
          this.pactsManager.necrocornDeficit = Math.max(
            this.pactsManager.necrocornDeficit - 0.5 * data.val,
            0,
          );
        }
        //Update effects:
        if (model.metadata.updatePreDeficitEffects) {
          model.metadata.updatePreDeficitEffects(this.game);
        }
        if (!model.metadata.special) {
          this.game.upgrade({
            policies: ["feedingFrenzy"],
          });
        }
        this.getZU("blackPyramid").jammed = false;
      }
    }
    this.game.render();
  }
}

registerClass("classes.managers.ReligionManager", ReligionManager);

export class PactsManager {
  game: GamePage;
  necrocornDeficit: number;
  fractureNecrocornDeficit: number;
  pacts: Pact[];

  constructor(game: GamePage) {
    this.game = game;
    this.necrocornDeficit = 0;
    this.fractureNecrocornDeficit = 50;
    this.pacts = ReligionData.createPacts();

    // Enforce rule: all Pacts must have price ratio of 1 exactly.
    this.pacts.forEach(function (meta) {
      meta.priceRatio = 1;
    });
  }

  necrocornDeficitPunishment() {
    for (const kitten in this.game.village.sim.kittens) {
      const skills = this.game.village.sim.kittens[kitten].skills;
      for (const job in skills) {
        skills[job] = 0;
      }
    }
    this.game.religion.getPact("fractured").on = 1;
    this.game.religion.getPact("fractured").val = 1;
    this.game.upgrade({
      transcendenceUpgrades: ["mausoleum"],
      policies: ["radicalXenophobia", "feedingFrenzy"],
      pacts: ["fractured"],
    });
    //this.game.religion.getPact("fractured").calculateEffects(this.game.religion.getPact("fractured"), this.game);
    this.game.religion.pactsManager.necrocornDeficit = 0;
    const alicornsLost =
      Math.round(100 * this.game.resPool.get("alicorn").value) / 100;
    this.game.msg(
      $I("msg.pacts.fractured", [this.game.getDisplayValueExt(alicornsLost)]),
      "alert",
      "ai",
    );
    this.game.resPool.get("alicorn").value = 0;
    const blackPyramid = this.game.religion.getZU("blackPyramid");
    for (const i in blackPyramid.effectsPreDeficit) {
      blackPyramid.effectsPreDeficit[i] = 0;
    }
    this.game.religion
      .getZU("blackPyramid")
      .updateEffects?.(this.game.religion.getZU("blackPyramid"), this.game);
  }

  resetState() {
    //console.warn(this)
    //console.warn(this.game.religion.pactsManager)
    //console.warn(this.game.religion.pactsManager.pacts);
    for (const i in this.game.religion.pactsManager.pacts) {
      this.game.religion.pactsManager.pacts[i].on = 0;
      this.game.religion.pactsManager.pacts[i].val = 0;
      this.game.religion.pactsManager.pacts[i].unlocked = false;
    }
  }

  getPactsTextSum() {
    // Every TT above 25 adds 100% to pact effects (not consumption)
    // and 10% to karma per millenia effect
    return $I("msg.pacts.info", [
      this.game.getEffect("pactsAvailable"),
      -this.game.getEffect("pactNecrocornConsumption"),
    ]);
  }

  getPactsTextDeficit() {
    if (this.game.religion.pactsManager.necrocornDeficit <= 0) {
      // No deficit. Nothing to see here.
      return "";
    }
    if (this.game.getEffect("repayDebtOnNecrocornGeneration")) {
      // We have deficit, but it gets paid off with Siphoning.
      return $I("msg.necrocornDeficit.info.with.siphoning", [
        Math.round(this.game.religion.pactsManager.necrocornDeficit * 10000) /
          10000,
        "-" +
          Math.round(
            100 * (1 - this.game.religion.pactsManager.getDebtPenaltyRatio()),
          ),
      ]);
    }

    // Else, we have deficit, & it makes Pacts consume more necrocorns to slowly pay it off.
    return $I("msg.necrocornDeficit.info", [
      Math.round(this.game.religion.pactsManager.necrocornDeficit * 10000) /
        10000,
      "-" +
        Math.round(
          100 * (1 - this.game.religion.pactsManager.getDebtPenaltyRatio()),
        ),
      Math.round(
        10000 * (0.15 * (1 + this.game.getEffect("deficitRecoveryRatio") / 2)),
      ) / 100,
      -Math.round(
        this.game.getEffect("necrocornPerDay") *
          (0.15 * (1 + this.game.getEffect("deficitRecoveryRatio"))) *
          1000000,
      ) / 1000000,
    ]);
  }

  getPactsTextKarmaPunishment() {
    if (!this.game.science.getPolicy("upfrontPayment").researched) {
      return "";
    }
    // Upfront Payment reduces karma effectiveness
    let karmaEffectiveness = this.getDebtPenaltyRatio();
    // Capped at -90% reduction
    karmaEffectiveness = Math.max(karmaEffectiveness, 0.1);

    if (karmaEffectiveness < 1) {
      // Transform into a percent:
      const reduction = 100 - 100 * karmaEffectiveness;
      return $I("msg.necrocornDeficit.upfrontPayment.penalty", [
        '<span class="resource-name">' +
          this.game.resPool.get("karma").title +
          "</span>", // Will be styled with CSS
        '<span title="' +
          reduction.toFixed(4) +
          '%">' +
          reduction.toFixed(0) +
          "%</span>",
      ]);
    }

    // Else, there's nothing to say.
    return "";
  }

  /**
   * If there is Pact debt, certain game-effects are reduced based on how deep into debt the player is.
   * This function calculates a ratio that effects are multiplied with.
   * At low debt, returns a number closer to 1.  At high debt, returns a number closer to 0.
   * If Pacts are Fractured, it's treated as though we have maximum debt.
   * @return A number from 0 to 1, inclusive.
   */
  getDebtPenaltyRatio() {
    if (
      this.game.religion.getPact("fractured").on ||
      this.necrocornDeficit >= this.fractureNecrocornDeficit
    ) {
      // Maximum debt
      return 0;
    }
    // Account for punishment exemption (0 by default):
    const lowerBound = this.game.getEffect("smallDebtPunishmentExemption");
    if (this.necrocornDeficit <= lowerBound) {
      // 0 debt
      return 1;
    }
    if (lowerBound >= this.fractureNecrocornDeficit) {
      console.warn(
        "smallDebtPunishmentExemption is too high relative to fractureNecrocornDeficit; cannot calculate debt penalty ratio!",
      );
    }
    return (
      1 -
      (this.necrocornDeficit - lowerBound) /
        (this.fractureNecrocornDeficit - lowerBound)
    );
  }

  /**
   * The necrocorn cost of settling the whole deficit: the debt owed, rounded up
   * to whole necrocorns.
   * @return A number in units of necrocorns.
   */
  getDebtPaymentPrice() {
    return Math.ceil(this.necrocornDeficit);
  }

  /**
   * Whether the deficit can be settled right now: a debt has to be owed, and the
   * pacts have to be a live feature.
   * @return A boolean.
   */
  canPayDebt() {
    return (
      this.necrocornDeficit > 0 && this.game.getFeatureFlag("MAUSOLEUM_PACTS")
    );
  }

  /**
   * Settle the deficit in full: hand over the necrocorns it costs, then wipe
   * the debt. Callers are expected to have checked #canPayDebt and the player's
   * ability to afford #getDebtPaymentPrice first.
   * @return The number of necrocorns handed over.
   */
  payDebt() {
    const price = this.getDebtPaymentPrice();
    this.game.resPool.addResEvent("necrocorn", -price);
    this.necrocornDeficit = 0;
    this.game.updateCaches();
    return price;
  }

  getNecrocornDeficitConsumptionModifier() {
    if (this.necrocornDeficit <= 0) {
      return 1;
    }
    const necrocornPerDay = this.game.getEffect("necrocornPerDay");
    if (this.game.getEffect("repayDebtOnNecrocornGeneration")) {
      // The new effect of Siphoning policy changes how you pay for Pacts
      return 1;
    }

    let necrocornDeficitRepaymentModifier =
      1 + 0.15 * (1 + this.game.getEffect("deficitRecoveryRatio") / 2);
    if (
      this.game.resPool.get("necrocorn").value +
        necrocornPerDay * necrocornDeficitRepaymentModifier <
      0
    ) {
      necrocornDeficitRepaymentModifier = Math.max(
        (necrocornPerDay * necrocornDeficitRepaymentModifier +
          this.game.resPool.get("necrocorn").value) /
          necrocornPerDay,
        0,
      );
      return necrocornDeficitRepaymentModifier;
    }

    return necrocornDeficitRepaymentModifier;
  }

  necrocornConsumptionDays(days: number) {
    //------------------------- necrocorns pacts -------------------------
    // deficit changing
    let necrocornDeficitRepaymentModifier = 1;

    // This is a NEGATIVE NUMBER if we have active Pacts
    const necrocornPerDay = this.game.getEffect("necrocornPerDay");
    if (this.game.getEffect("repayDebtOnNecrocornGeneration")) {
      // Debt is not paid in fractional necrocorns each day;
      // rather, it is paid when we generate necrocorns.
      // We do accumulate debt each day, though.
      this.necrocornDeficit -= necrocornPerDay * days;
      return;
    }

    // if siphening is not enough to pay for per day consumption ALSO consume necrocorns;
    if (this.necrocornDeficit > 0) {
      necrocornDeficitRepaymentModifier =
        1 + 0.15 * (1 + this.game.getEffect("deficitRecoveryRatio") / 2);
    }
    if (
      this.game.resPool.get("necrocorn").value +
        necrocornPerDay * days * necrocornDeficitRepaymentModifier <
      0
    ) {
      this.necrocornDeficit += Math.max(
        -necrocornPerDay * days - this.game.resPool.get("necrocorn").value,
        0,
      );
      necrocornDeficitRepaymentModifier = 1;
    } else if (this.necrocornDeficit > 0) {
      this.necrocornDeficit +=
        necrocornPerDay *
        (0.15 * (1 + this.game.getEffect("deficitRecoveryRatio")) * days);
      this.necrocornDeficit = Math.max(this.necrocornDeficit, 0);
    }
    this.game.resPool.addResPerTick(
      "necrocorn",
      necrocornPerDay * necrocornDeficitRepaymentModifier * days,
    );
  }

  pactsMilleniumKarmaKittens(millenium: number) {
    // pacts karma effect
    /*
		unspent pacts generate karma each 1000 years based on kitten numbers
		pactsAvailable are created by mausoleum cryptotheology and radicalXenophobia
		this function adds appropriate karmaKittens and returns change in karma; temporary logs karma generation
		TODO: maybe make HG bonus play into this
		*/
    const kittens = Math.round(
      this.game.resPool.get("kittens").value *
        (1 + this.game.getEffect("simScalingRatio")),
    );
    if (kittens > 35 && this.game.getEffect("pactsAvailable") > 0) {
      const _oldKarmaKittens = this.game.karmaKittens;
      const kittensKarmaPerMinneliaRatio = this.game.getEffect(
        "kittensKarmaPerMinneliaRatio",
      );
      this.game.karmaKittens +=
        millenium *
        this.game._getKarmaKittens(kittens) *
        this.game.getUnlimitedDR(
          kittensKarmaPerMinneliaRatio *
            Math.max(1 + 0.1 * (this.game.religion.transcendenceTier - 25), 1) *
            this.game.getEffect("pactsAvailable"),
          100,
        );
      const karmaOld = this.game.resPool.get("karma").value;
      this.game.updateKarma();
      //console.log("produced " + String(this.game.resPool.get("karma").value - karmaOld) + " karma");
      //console.log("produced " + String(this.game.karmaKittens - oldKarmaKittens) + " karmaKittens"); //for testing purposes - comment over before merging into ML
      return this.game.resPool.get("karma").value - karmaOld;
    }
    return 0;
  }

  /**
   * This function counts how many unique Pacts the player is running.
   * For the purposes of this function, Fractured doesn't count.
   * We're talking about regular Pacts here.
   * @return A number.  Specifically a nonnegative integer, because that's the type of number you usually use when counting something.
   */
  countUniqueActivePacts() {
    if (!this.game.getFeatureFlag("MAUSOLEUM_PACTS")) {
      return 0;
    }
    let counter = 0;
    for (let i = 0; i < this.pacts.length; i++) {
      const pact = this.pacts[i];
      if (pact.name === "fractured" && pact.on) {
        // There can be game-states where Fractured is on but
        // so are some other Pacts (such as in the middle of
        // the tick when fracturing triggers, before the engine
        // has finished updating things)
        return 0;
      }
      if (pact.special) {
        continue;
      } // Skip counting this one
      if (pact.on) {
        counter++;
      }
    }
    return counter;
  }

  /**
   * This function counts how many total Pacts the player is running.
   * For the purposes of this function, Fractured doesn't count.
   * We're talking about regular Pacts here.
   * @return A nonnegative integer
   */
  countActivePacts() {
    if (!this.game.getFeatureFlag("MAUSOLEUM_PACTS")) {
      return 0;
    }
    let sum = 0;
    for (let i = 0; i < this.pacts.length; i++) {
      const pact = this.pacts[i];
      if (pact.name === "fractured" && pact.on) {
        // There can be game-states where Fractured is on but
        // so are some other Pacts (such as in the middle of the
        // tick when fracturing triggers, before the engine has
        // finished updating things)
        return 0;
      }
      if (pact.special) {
        continue;
      } // Skip counting this one
      sum += pact.on;
    }

    return sum;
  }
}

registerClass("classes.religion.PactsManager", PactsManager);
