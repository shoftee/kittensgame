/* global */

/**
 * ======================================
 *  Welcome to the JEST KG bootloader!
 *
 *  dojo is problematic to load in the headless jest context,
 *  given that it is a bunch of AMD modules with a lot of XHR request in the .xd. wrapper we use
 *
 *  Until this problem is fixed (and trust me, it's not straightforward), we will use the mocked dojo
 *
 *  To at least load the game core, we are relying on the portable dojo.declare version and some fuckery with
 *  global namespaces
 * =======================================
 */

try {
  require("../src/react.ts");

  // React 18 only enables act() in an explicit test environment.
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  // Production status logs ("Loading server settings...", "Game saved", the
  // simulated autosave during long tick runs) are jest output noise; tests
  // that assert a log spy console.log themselves. Assigned directly because
  // restoreAllMocks in individual suites would resurrect a spy here.
  console.log = () => {};

  global.$ = require("../lib/jQuery");
  // The browser exposes jQuery as both $ and jQuery; core.js's animate()
  // references the latter directly.
  global.jQuery = global.$;

  //todo: make portable dojo for jest bootloader
  const createNamespace = require("./declare");

  //---------- inventing creative workarounds since 20XX -------
  const namespace = { com: {}, classes: {}, mixin: {} };
  const dojo = createNamespace(namespace);
  global.com = namespace.com;
  global.classes = namespace.classes;
  global.mixin = namespace.mixin;

  //-------------------------------------------------------------
  //we can't load dojo so let's just mock it (what could possibly go wrong)
  global.dojo = {
    version: { minor: 6 },
    declare: dojo.declare,
    destroy: function () {},
    empty: function () {},
    byId: function () {},
    forEach: function (array, predicate) {
      for (const i in array) {
        predicate(array[i]);
      }
    },
    clone: function (mixin) {
      // Real dojo.clone deep-copies plain data; a shallow Object.assign made
      // nested objects shared between the source and the "copy".
      if (mixin instanceof Array) {
        // Recursively deep-copying arrays? What could go wrong?
        return mixin.map(function (elem) {
          return global.dojo.clone(elem);
        });
      }
      if (mixin === null || typeof mixin !== "object") {
        return mixin;
      }
      const out = {};
      for (const key in mixin) {
        if (Object.prototype.hasOwnProperty.call(mixin, key)) {
          out[key] = global.dojo.clone(mixin[key]);
        }
      }
      return out;
    },
    hitch: function (ctx, method) {
      // Real dojo.hitch appends the trailing arguments to every invocation;
      // bind the varargs (not the arguments object itself, which is the
      // [ctx, method, ...] array).
      return method.bind(ctx, ...Array.prototype.slice.call(arguments, 2));
    },
    connect: function () {},
    publish: function () {},
    subscribe: function () {},
    mixin: function (obj, mixin) {
      return Object.assign(obj, mixin);
    },
  };

  const xhrMock = {
    done: function () {
      return this;
    },
    fail: function () {
      return this;
    },
  };
  /*global.$ = {
        ajax: function(){ return xhrMock; }
    }*/
  global.$.ajax = function () {
    return xhrMock;
  };

  global.LZString = require("../lib/lz-string.js");
  require("../lib/system.js");

  global.mitt = require("../lib/mitt.js");
  require("../shims");
  require("../src/config.ts");
  require("../src/i18n.ts");

  //mock $I — returns "$key$"; with args, "$key$(a|b|...)" so tests can match
  // localized output without depending on any real locale file.
  global.$I = function (key, args) {
    if (!args || !args.length) {
      return "$" + key + "$";
    }
    return "$" + key + "$[" + args.join("|") + "]";
  };

  require("../core");
  require("../src/components/Tab.ts");
  require("../src/tabs/AchTab.ts");
  require("../src/tabs/BuildingsTab.ts");
  require("../src/tabs/ChallengesTab.ts");
  require("../src/tabs/DiplomacyTab.ts");
  require("../src/tabs/QueueTab.ts");
  require("../src/tabs/ReligionTab.ts");
  require("../src/tabs/ScienceTab.ts");
  require("../src/tabs/SettingsTab.ts");
  require("../src/tabs/SpaceTab.ts");
  require("../src/tabs/StatsTab.ts");
  require("../src/tabs/TimeTab.ts");
  require("../src/tabs/VillageTab.ts");
  require("../src/tabs/WorkshopTab.ts");
  require("../src/console.ts");
  require("../src/data/building-data.ts");
  require("../src/data/tech-data.ts");
  require("../src/data/policy-data.ts");
  require("../src/data/workshop-data.ts");
  require("../src/data/religion-data.ts");
  require("../src/data/space-data.ts");
  require("../src/data/diplomacy-data.ts");
  require("../src/data/achievement-data.ts");
  require("../src/data/prestige-data.ts");
  require("../src/data/challenge-data.ts");
  require("../src/data/time-data.ts");
  require("../src/data/village-data.ts");
  require("../src/managers/TabManager.ts");
  require("../src/managers/fulfillment.ts");
  require("../src/components/ButtonController.tsx");
  require("../src/components/MetadataBtnController.ts");
  require("../src/components/buildings/BuildingBtnModernController.tsx");
  require("../src/components/buildings/StagingBldBtnController.ts");
  require("../src/components/space/PlanetBuildingBtnController.ts");
  require("../src/components/space/SpaceProgramBtnController.tsx");
  require("../src/components/time/ChronoforgeBtnController.tsx");
  require("../src/components/time/VoidSpaceBtnController.tsx");
  require("../src/components/time/FixCryochamberBtnController.ts");
  require("../src/components/trade/EmbassyButtonController.ts");
  require("../src/components/religion/ZigguratBtnController.tsx");
  require("../src/components/religion/OrderOfTheSunBtnController.ts");
  require("../src/components/religion/PactsBtnController.ts");
  require("../src/components/religion/TranscendenceBtnController.ts");
  require("../src/components/science/TechButtonController.ts");
  require("../src/components/science/PolicyBtnController.tsx");
  require("../src/components/workshop/UpgradeButtonController.ts");
  require("../src/components/workshop/ZebraUpgradeButtonController.ts");

  require("../src/managers/ResourceManager.ts");
  require("../src/managers/CalendarManager.ts");
  require("../src/managers/BuildingsManager.ts");
  require("../src/village/Kitten.ts");
  require("../src/village/Loadout.ts");
  require("../src/village/KittenSim.ts");
  require("../src/village/VillageMap.ts");
  require("../src/managers/VillageManager.ts");
  require("../src/managers/ScienceManager.ts");
  require("../src/managers/WorkshopManager.ts");
  require("../src/managers/DiplomacyManager.ts");
  require("../src/managers/ReligionManager.ts");
  require("../src/managers/AchievementsManager.ts");
  require("../src/managers/SettingsManager.ts");

  require("../src/managers/SpaceManager.ts");
  require("../src/managers/PrestigeManager.ts");
  require("../src/managers/TimeManager.ts");
  require("../src/managers/QueueManager.ts");
  require("../src/managers/StatsManager.ts");
  require("../src/managers/ChallengesManager.ts");
  require("../src/managers/VoidManager.ts");
  require("../src/game/Preview.ts");
  require("../src/math.ts");
  require("../src/tooltip-position.ts");
  require("../src/game/Timer.ts");
  require("../src/game/UndoChange.ts");
  require("../src/game/Telemetry.ts");
  require("../src/game/Server.ts");
  require("../src/game/EffectsManager.ts");
  require("../src/game/GamePage.ts");
  require("../src/game/DesktopUI.ts");

  jest.spyOn(global.console, "log").mockImplementation(() => jest.fn());
  jest.spyOn(global.console, "trace").mockImplementation(() => jest.fn());
  jest.spyOn(global.console, "warn").mockImplementation(() => jest.fn());
} catch (e) {
  console.log("oh no big error");
  console.error(e);
}
