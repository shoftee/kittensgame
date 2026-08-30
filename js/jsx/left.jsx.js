/* global 

    $r,
    WCollapsiblePanel:readonly,
    WResourceRow:readonly, 
    WCraftRow:readonly, 
    WResourceTable:readonly,
    WCraftTable:readonly,
    WLeftPanel:writable,
    WPins: readonly,
    WTooltip:readonly,
    WCraftShortcut:readonly,
    game
*/

/* WCollapsiblePanel moved to src/components/WCollapsiblePanel.tsx (React 18
   function component); exposed on window.WCollapsiblePanel for the remaining
   classic left.jsx components. */

/* WResourceRow moved to src/components/WResourceRow.tsx (React 18 function
   component, memoized); exposed on window.WResourceRow for WResourceTable. */

/* WCraftShortcut moved to src/components/WCraftShortcut.tsx (React 18 function
   component); exposed on window.WCraftShortcut for WCraftRow. */
/*=======================================================
                    CRAFT RESOURCE ROW
=======================================================*/

/* WCraftRow moved to src/components/WCraftRow.tsx (React 18 function
   component, memoized); exposed on window.WCraftRow for WCraftTable. */

/*=======================================================
                     RESORUCES
=======================================================*/

/* WResourceTable moved to src/components/WResourceTable.tsx (React 18
   function component); exposed on window.WResourceTable for the still-classic
   left.jsx. */

/*=======================================================
                        CRAFT
=======================================================*/

/* WCraftTable moved to src/components/WCraftTable.tsx (React 18 function
   component); exposed on window.WCraftTable for the still-classic left.jsx. */

/* WPins moved to src/components/WPins.tsx (React 18 function component);
   exposed on window.WPins for the still-classic left.jsx. */

WLeftPanel = React.createClass({
  getDefaultProperties: function () {
    return { game: null };
  },
  getInitialState: function () {
    return { game: this.props.game };
  },

  getResources: function () {
    var resPool = [];
    var game = this.state.game;

    resPool = resPool.concat(game.resPool.resources);
    resPool = resPool.concat(game.resPool.getPseudoResources());
    return resPool;
  },

  render: function () {
    var game = this.state.game,
      reqRes = game.getRequiredResources(game.selectedBuilding);

    var huntCost = 100 - game.getEffect("huntCatpowerDiscount");
    var catpower = game.resPool.get("manpower");
    var huntCount = Math.floor(catpower.value / huntCost);

    var canHunt =
      (game.resPool.get("paragon").value > 0 ||
        game.science.get("archery").researched) &&
      !game.challenges.isActive("pacifism");
    var showFastHunt = catpower.value >= huntCost;

    var map = game.village.map;
    var lastBiomeName = map.lastBiome
      ? game.village.getBiome(map.lastBiome).title
      : "";
    var canExplore =
      map.lastBiome && !map.currentBiome && map.squad.hp >= map.getMaxHP();

    var canSacrifice = game.religion.getHasUnlockedUnicornSacrifice();
    var maxAvailableSacrifices = game.religion.getAvailableUnicornSacrifices();

    //---------- advisor ---------
    var showAdvisor = false;

    if (game.bld.get("field").on > 0) {
      var calendar = game.calendar,
        winterDays =
          calendar.daysPerSeason -
          (calendar.getCurSeason().name === "winter" ? calendar.day : 0);

      var catnipPerTick = game.winterCatnipPerTick;

      showAdvisor =
        game.resPool.get("catnip").value +
          winterDays * catnipPerTick * calendar.ticksPerDay <=
        0;
    }
    //----------------------------

    return $r("div", null, [
      $r(WResourceTable, { resources: this.getResources(), reqRes: reqRes }),

      $r(
        "div",
        {
          id: "advisorsContainer",
          style: {
            paddingTop: "10px",
            display: showAdvisor ? "block" : "none",
          },
        },
        $I("general.food.advisor.text"),
      ),
      $r(
        "div",
        {
          id: "fastHuntContainer",
          className: "pin-link",
          style: {
            display: canHunt ? "block" : "none",
            visibility: showFastHunt ? "visible" : "hidden",
          },
        },
        $r(
          "a",
          { href: "#", onClick: this.huntAll },
          $I("left.hunt") + " (",
          $r(
            "span",
            {
              id: "fastHuntContainerCount",
              className: "pin-link-quantity",
            },
            [
              game.getDisplayValueExt(huntCount, false, false, 0),
              " ",
              huntCount === 1 ? $I("left.hunt.time") : $I("left.hunt.times"),
            ],
          ),
          ")",
        ),
      ),
      $r(
        "div",
        {
          id: "fastExploreContainer",
          className: "pin-link",
          style: {
            display: canExplore ? "block" : "none",
          },
        },
        $r(
          "a",
          { href: "#", onClick: this.exploreLast },
          $I("left.explore", [lastBiomeName]),
        ),
      ),
      $r(
        "div",
        {
          id: "fastSacrificeContainer",
          className: "pin-link sidebar-section",
          style: {
            display: canSacrifice ? "block" : "none",
            visibility: maxAvailableSacrifices >= 1 ? "visible" : "hidden",
          },
        },
        $r(
          "a",
          { href: "#", onClick: this.sacrificeAllUnicorns },
          $I("left.sacrifice") + " (",
          $r(
            "span",
            {
              id: "fastSacrificeContainerCount",
              className: "pin-link-quantity",
            },
            game.getDisplayValueExt(
              maxAvailableSacrifices,
              false /*prefix*/,
              false /*usePerTickHack*/,
              0 /*precision*/,
            ) +
              " " +
              (maxAvailableSacrifices === 1
                ? $I("left.hunt.time")
                : $I("left.hunt.times")),
          ),
          ")",
        ),
      ),
      $r(
        "div",
        {
          id: "fastPraiseContainer",
          className: "pin-link sidebar-section",
          style: { visibility: "hidden" },
        },
        $r("a", { href: "#", onClick: this.praiseAll }, $I("left.praise")),
      ),

      $r(WPins, { game: game }),
      $r(WCraftTable, { resources: game.resPool.resources, reqRes: reqRes }),
    ]);
  },

  huntAll: function (event) {
    this.state.game.huntAll(event);
  },

  exploreLast: function (event) {
    event.preventDefault();
    var map = this.state.game.village.map;
    if (map.lastBiome && map.squad.hp >= map.getMaxHP()) {
      map.currentBiome = map.lastBiome;
    }
  },

  praiseAll: function (event) {
    this.state.game.praise(event);
  },

  sacrificeAllUnicorns: function (event) {
    this.state.game.sacrificeAllUnicorns(event);
  },

  componentDidMount: function () {
    var self = this;
    subscribe("ui/update", function (game) {
      self.setState({ game: game });
    });
  },
});
