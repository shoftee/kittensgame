import { KGConfig } from "../config";
import { flushSync } from "react-dom";
import { renderSync } from "../react";
import TooltipPosition from "../tooltip-position";
import WApp from "../components/app/WApp";
import WTabBar from "../components/app/WTabBar";

/**
 * Class that provides an abstraction layer for UI/model communication
 * Extended in web version and in mobile version, so change signatures below only if you can change them in mobile too!
 */
export class UISystem {
  declare game: GamePage;

  setGame(game: GamePage) {
    this.game = game;
  }

  render() {}

  update() {}

  updateOptions() {}

  unlockScheme(_name: string) {}

  relockSchemes() {}

  notifyLogEvent(_logmsg: ConsoleMessage) {}

  confirm(
    _title: string,
    _msg: string,
    _callbackOk: () => void,
    _callbackCancel?: () => void,
  ) {}

  openPopupPage(_pageName: string) {}

  pulse(_node: HTMLElement) {}

  displayAutosave() {}

  resetConsole() {}

  renderFilters() {}

  renderConsoleLog() {}

  saveExport(_encodedData: string, _rawData?: SaveData) {}

  observeCallback(_handler: () => unknown) {}

  observeClear() {}

  updateLanguage() {}

  updateNotation() {}

  load() {}

  save() {}

  isEffectMultiplierEnabled() {
    return false;
  }

  /**
   * Lays out one resource breakdown row (see GamePage.getStackElemString).
   * The legacy tooltip is a flat text blob, so the value is floated to the right
   * and rows are separated by line breaks.
   */
  formatStackRow(label: string, value: string) {
    return label + '&nbsp;<div style="float: right;">' + value + "</div><br>";
  }

  checkForUpdates() {
    //nothing
  }
}

registerClass("classes.ui.UISystem", UISystem);

interface Keybind {
  name: string;
  key: string;
  shift: boolean;
  alt: boolean;
  control: boolean;
  action?: () => void;
}

interface LogFilter {
  title: string;
  enabled: boolean;
  unlocked: boolean;
}

/**
 * Legacy UI renderer
 */
export class DesktopUI extends UISystem {
  containerId: string;
  logMessagesToFade: number | null = null;

  /** Per-tick refresh hook for the shared #tooltip, set by attachTooltip. */
  tooltipUpdateFunc: (() => TooltipPayload) | null = null;
  /** The node the shared #tooltip is currently attached to. */
  tooltipOwnerDomNode: HTMLElement | null = null;
  /** React root rendering the shared #tooltip's payload. */
  tooltipRoot: ReturnType<typeof createRoot> | null = null;

  fontSize: number | null = null;

  //current selected game tab
  activeTabId = "Bonfire";

  keyStates = {
    shiftKey: false,
    ctrlKey: false,
    altKey: false,
  };

  isCenter = false;

  defaultSchemes: string[];
  allSchemes: string[];

  appRoot: ReturnType<typeof createRoot> | null = null;

  // Persistent per-tab DOM: the tab bar is a React root, content divs
  // stay mounted (hidden tabs freeze instead of being destroyed).
  tabBarRoot: ReturnType<typeof createRoot> | null = null;
  tabContainers: Record<string, HTMLElement> = {};
  tabDirty: Record<string, boolean> = {};

  constructor(containerId: string) {
    super();
    this.containerId = containerId;

    this.defaultSchemes = ["default"].concat(
      new KGConfig().statics.defaultSchemes,
    );
    this.allSchemes = ["default"].concat(new KGConfig().statics.schemes);

    document.documentElement.addEventListener("click", () => {
      (this.game.stats.getStat("totalClicks") as Stat).val += 1;
    });

    document.documentElement.addEventListener("keyup", (event) => {
      // Allow user extensibility to keybindings in core events
      const keybinds: Keybind[] = [
        {
          name: "Bonfire",
          key: "B",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Village",
          key: "V",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Science",
          key: "S",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Workshop",
          key: "W",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Trade",
          key: "T",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Religion",
          key: "R",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Space",
          key: "P",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Time",
          key: "I",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Achievements",
          key: "M",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Stats",
          key: "A",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Challenges",
          key: "C",
          shift: true,
          alt: false,
          control: false,
        },
        {
          name: "Close Options",
          key: "Escape",
          shift: false,
          alt: false,
          control: false,
          action: function () {
            $("div.dialog:visible").last().hide();
          },
        },
      ];

      this.logMessagesToFade = 15; //how many messages to fade as they approach message limits

      //babel someday

      /*var allKeybinds = typeof userKeybinds != 'undefined' ? userKeybinds.concat(keybinds) : keybinds;
            var keybind = allKeybinds.find(function(x){
                return x.key === event.key &&
                x.shift == event.shiftKey &&
                x.alt == event.altKey &&
                x.control == event.ctrlKey; });*/

      let keybind: Keybind | null = null;
      for (const i in keybinds) {
        const k = keybinds[i];
        if (
          k.key === event.key &&
          k.shift == event.shiftKey &&
          k.alt == event.altKey &&
          k.control == event.ctrlKey
        ) {
          keybind = k;
          break;
        }
      }

      const target = event.target as HTMLInputElement;
      const targetType = target.type;
      const isInputElement =
        target.tagName === "TEXTAREA" ||
        (target.tagName === "INPUT" &&
          (targetType === "text" ||
            targetType === "number" ||
            targetType === "password" ||
            targetType === "email"));
      const isTabNumber =
        (event.keyCode >= 48 && event.keyCode <= 57) ||
        (event.keyCode >= 96 && event.keyCode <= 105);
      //console.log(isTabNumber, event.keyCode);

      if (keybind && keybind.action) {
        // If a keybind is found and has a specific action
        keybind.action();
      } else if (!isInputElement && isTabNumber) {
        let tabIndex = 9;
        if (event.keyCode >= 97) {
          //numpad
          tabIndex = event.keyCode - 97;
        } else if (event.keyCode >= 49 && event.keyCode <= 57) {
          //number row
          tabIndex = event.keyCode - 49;
        }
        if (this.game.tabs[tabIndex].visible) {
          this.game.ui.activeTabId = this.game.tabs[tabIndex].tabId as string;
          this.game.ui.render();
        }
      } else if (
        !isInputElement &&
        (event.keyCode == 37 || event.keyCode == 39)
      ) {
        //left arrow, right arrow
        const visibleTabs: TabView[] = [];
        let activeTabIndex = 0;
        for (let i = 0; i < this.game.tabs.length; i++) {
          const tab = this.game.tabs[i];
          if (tab.visible) {
            if (tab.tabId == this.game.ui.activeTabId) {
              activeTabIndex = visibleTabs.length;
            }
            visibleTabs.push(tab);
          }
        }
        const jump = event.keyCode == 37 ? -1 : 1;
        const switchTab = visibleTabs[activeTabIndex + jump];
        if (switchTab) {
          this.game.ui.activeTabId = switchTab.tabId as string;
          this.game.ui.render();
        }
      } else if (
        !isInputElement &&
        keybind &&
        keybind.name != this.game.ui.activeTabId
      ) {
        // If a keybound is found and the tab isn't current
        for (let i = 0; i < this.game.tabs.length; i++) {
          if (
            this.game.tabs[i].tabId === keybind.name &&
            this.game.tabs[i].visible
          ) {
            this.game.ui.activeTabId = keybind.name;
            this.game.ui.render();
            break;
          }
        }
      }
    });
  }

  /**
   * Attaches onMouseOver/onMouseOut events to a given DOM node in order to display tooltip.
   * All tooltips will reuse the same container.
   */
  attachTooltip(
    container: HTMLElement,
    topPosition: number,
    leftPosition: number,
    contentProvider: () => TooltipPayload,
  ) {
    const gameNode = document.getElementById("game") as HTMLElement;
    const tooltip = document.getElementById("tooltip") as HTMLElement;

    const setTooltipContent = () => {
      const payload = contentProvider();
      const element =
        typeof payload === "string"
          ? $r("div", { dangerouslySetInnerHTML: { __html: payload } })
          : payload;
      if (!this.tooltipRoot) {
        this.tooltipRoot = createRoot(tooltip);
      }
      const root = this.tooltipRoot;
      flushSync(() => {
        root.render(element);
      });
      return payload;
    };

    const showTooltip = (e: Event) => {
      e.stopPropagation();
      this.tooltipUpdateFunc = setTooltipContent;
      const payload = setTooltipContent();

      this.tooltipOwnerDomNode = container;

      if (payload) {
        tooltip.style.display = "";
      }

      const pageX = window.pageXOffset;
      const pageY = window.pageYOffset;
      const ownerRect = container.getBoundingClientRect();
      const gameRect = gameNode.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();

      const pos = TooltipPosition.compute({
        owner: { top: ownerRect.top + pageY, left: ownerRect.left + pageX },
        game: { top: gameRect.top + pageY, left: gameRect.left + pageX },
        offsets: { top: topPosition, left: leftPosition },
        tooltipSize: { width: tooltipRect.width, height: tooltipRect.height },
        viewport: {
          scrollX: pageX,
          scrollY: pageY,
          width: window.innerWidth,
          height: window.innerHeight,
        },
      });

      tooltip.style.top = pos.top + "px";
      tooltip.style.left = pos.left + "px";
    };

    container.addEventListener("mouseover", showTooltip);

    container.addEventListener("mouseout", () => {
      this.hideTooltip();
    });

    container.addEventListener("keydown", (e) => {
      if (e.code == "Space") {
        e.stopPropagation();
        e.preventDefault();

        showTooltip(new Event("keydown"));
        tooltip.focus();
      }
    });

    return contentProvider;
  }

  hideTooltip() {
    this.tooltipUpdateFunc = null;
    this.tooltipOwnerDomNode = null;
    (document.getElementById("tooltip") as HTMLElement).style.display = "none";
  }

  setGame(game: GamePage) {
    this.game = game;

    //This tooltip needs to be created EXACTLY ONCE.
    //(Calling it more than once would create performance issues because (in the current implementation) old event
    // listeners don't ever get un-attached, which can cause noticeable lag when thousands of event listeners fire
    // simultaneously.  Un-attaching event listeners is hard because we're implementing them using anonymous functions.)
    //It needs to be created AFTER the game is created, so it can't happen in the DesktopUI#constructor.
    game.ui.attachTooltip($("#undoBtn")[0], -30, -30, function () {
      const undoState = game.undoChange;
      if (undoState) {
        return undoState.getEventDescription(undoState.events[0]);
      }
      //Else, undoState doesn't exist currently:
      return "";
    });

    game.ui.attachTooltip($("#schemeTip")[0], 0, 20, function () {
      return (
        "<div class='option-tooltip'>" + $I("ui.option.scheme.tip") + "</div>"
      );
    });
  }

  render() {
    const game = this.game;

    const midColumn = document.getElementById("midColumn") as HTMLElement;
    const scrollPosition = midColumn.scrollTop;

    const container = document.getElementById(this.containerId) as HTMLElement;

    // The static boot-failure fallback lives in the UI container; the first
    // successful render proves the game drew, so it goes away. A boot that
    // fails before this keeps the advice on screen.
    const bootFallback = document.getElementById("bootFallback");
    if (bootFallback) {
      bootFallback.remove();
    }

    // The tab bar is rendered by WTabBar; each tab's content div is created
    // once and kept mounted: hidden tabs freeze instead of being destroyed,
    // so classic panel state and React component state survive tab switches.
    if (!this.tabBarRoot) {
      const slot = document.createElement("div");
      slot.style.display = "contents";
      container.appendChild(slot);
      this.tabBarRoot = createRoot(slot);
      this.tabContainers = {};
      this.tabDirty = {};
    }

    //TODO: remove hardcoded id?
    //this.toolbar.render(dojo.byId("headerToolbar"));

    game.calendar.render();

    const visibleTabs: TabView[] = [];

    for (let i = 0; i < game.tabs.length; i++) {
      const tab = game.tabs[i];
      tab.domNode = null;
      if (tab.visible) {
        visibleTabs.push(tab);
      }
    }

    for (let i = 0; i < visibleTabs.length; i++) {
      visibleTabs[i].updateTab();
    }

    renderSync(this.tabBarRoot, $r(WTabBar));

    // Ensure every visible tab has its persistent content div, show the
    // active one and hide the rest. Hidden tabs keep their DOM.
    for (let i = 0; i < game.tabs.length; i++) {
      const tab = game.tabs[i];

      if (!tab.visible) {
        continue;
      }

      const tabContainer = this.getTabContainer(tab);

      tabContainer.style.display = tab.tabId == this.activeTabId ? "" : "none";
    }

    // The active tab re-renders on every ui.render(); legacy tabs rebuild
    // their DOM, React-rendered tabs reconcile in place. Hidden tabs were
    // marked dirty instead and re-render on their next activation; only
    // switchTab skips the re-render.
    for (let i = 0; i < game.tabs.length; i++) {
      const tab = game.tabs[i];

      if (tab.tabId == this.activeTabId) {
        this.rebuildTabContent(tab);
        break;
      }
    }

    // Everything but the active tab may have missed this structural change
    // and rebuilds on its next activation.
    for (const tabId in this.tabContainers) {
      if (tabId != this.activeTabId) {
        this.tabDirty[tabId] = true;
      }
    }

    midColumn.scrollTop = scrollPosition;
    this.update();

    //-------------------------
    const now = new Date();
    if (now.getDate() == 1 && now.getMonth() == 3) {
      $(".console-intro")
        .css("font-size", "300%")
        .addClass("blaze")
        .text($I("console.intro.zebra"));
    } else {
      $(".console-intro")
        .css("font-size", "100%")
        .removeClass("blaze")
        .text($I("console.intro"));
    }

    if (!this.appRoot) {
      // portals append to their slot rather than replacing its content, so
      // clear the static placeholders once before the first mount
      [
        "headerToolbar",
        "leftColumnViewport",
        "midColumnViewport",
        "queueViewport",
      ].forEach((id) => {
        const slot = document.getElementById(id);
        if (slot) {
          slot.innerHTML = "";
        }
      });

      const container = document.createElement("div");
      container.style.display = "contents";
      document.body.appendChild(container);
      this.appRoot = createRoot(container);
    }

    renderSync(this.appRoot, $r(WApp, { game: this.game }));
  }

  /**
   * Activates a tab without the full render(): the tab's persistent content
   * div is shown, a dirty or empty one rebuilds, and ui.update() refreshes
   * it. React component state survives switches between clean tabs.
   */
  switchTab(tab: TabView) {
    this.game.telemetry.logRouteChange(tab.tabId);

    if (this.activeTabId == tab.tabId) {
      return;
    }
    this.activeTabId = tab.tabId as string;

    renderSync(this.tabBarRoot as ReturnType<typeof createRoot>, $r(WTabBar));

    for (let i = 0; i < this.game.tabs.length; i++) {
      const other = this.game.tabs[i];
      const otherContainer = this.tabContainers[other.tabId as string];
      if (otherContainer) {
        otherContainer.style.display = other.tabId == tab.tabId ? "" : "none";
      }
    }

    const tabContainer = this.getTabContainer(tab);
    if (this.tabDirty[tab.tabId as string] || !tabContainer.hasChildNodes()) {
      this.rebuildTabContent(tab);
    }

    this.update();
  }

  getTabContainer(tab: TabView) {
    let tabContainer = this.tabContainers[tab.tabId as string];
    if (!tabContainer) {
      tabContainer = document.createElement("div");
      tabContainer.className = "tabInner " + tab.tabId;
      (document.getElementById(this.containerId) as HTMLElement).appendChild(
        tabContainer,
      );
      this.tabContainers[tab.tabId as string] = tabContainer;
    }
    return tabContainer;
  }

  /**
   * Re-renders one tab's content. Legacy tabs rebuild their DOM from
   * scratch; React-rendered tabs reconcile in place through their cached
   * root.
   */
  rebuildTabContent(tab: TabView) {
    const tabContainer = this.tabContainers[tab.tabId as string];
    if (!tab.reactRoot) {
      tabContainer.replaceChildren();
    }
    delete this.tabDirty[tab.tabId as string];
    tab.render(tabContainer);
  }

  //---------------------------------------------------------------
  update() {
    //TODO: use ui managers?
    this.updateTabs();
    this.updateUndoButton();

    //this.toolbar.update();

    if (this.tooltipUpdateFunc) {
      this.tooltipUpdateFunc();
    }

    // clear tooltips/highlights if their owning element doesn't exist
    // anymore. if an element disappears (i.e. is removed from the DOM),
    // its onmouseout handler does not fire, so the highlights/tooltips
    // would get stuck.
    if (this.tooltipOwnerDomNode) {
      if (!document.contains(this.tooltipOwnerDomNode)) {
        this.hideTooltip();
      }
    }
    if (this.game.selectedBuildingDomNode) {
      if (!document.contains(this.game.selectedBuildingDomNode)) {
        this.game.clearSelectedObject();
      }
    }

    //wat
    /*React.render($r(WLeftPanel, {
            game: this.game
        }), document.getElementById("leftColumnViewport")); */
    publish("ui/update", this.game);
  }

  updateTabs() {
    const tabs = this.game.tabs;
    for (let i = 0; i < tabs.length; i++) {
      const tab = tabs[i];

      if (tab.tabId == this.activeTabId) {
        tab.update();
      }
    }
  }

  updateUndoButton() {
    const undoState = this.game.undoChange;
    const isVisible = undoState !== null;
    $("#undoBtn").toggle(isVisible);

    if (isVisible) {
      $("#undoBtn").text(
        $I("ui.undo", [Math.floor(undoState.ttl / this.game.ticksPerSecond)]),
      );
    }
  }

  updateLanguage() {
    const languageSelector = $("#languageSelector");
    $("#languageApplyLink").toggle(
      languageSelector.val() != i18nLang.getLanguage(),
    );
  }

  applyLanguage() {
    const languageSelector = $("#languageSelector");
    i18nLang.updateLanguage(languageSelector.val());
    this.game.updateOptionsUI();
    window.location.reload();
  }

  updateNotation() {
    const notationSelector = $("#notationSelector");
    this.game.opts.notation = notationSelector.val();
  }

  updateOptions() {
    const game = this.game;

    if (game.unlockedSchemes.indexOf(game.colorScheme as string) < 0) {
      game.colorScheme = "default";
    }
    $("body").removeClass();
    $("body").addClass("scheme_" + game.colorScheme);
    if (!game.opts.hideBGImage) {
      $("body").addClass("with_background_image");
    }

    if (game.opts.tooltipsInRightColumn) {
      $("#tooltip")
        .detach()
        .appendTo("#rightColumn")
        .addClass("tooltip-in-right-column");
    } else {
      $("#tooltip")
        .detach()
        .appendTo("#game")
        .removeClass("tooltip-in-right-column");
    }

    game.settingsTab.render($("#optionsDiv")[0]);

    //The settingsTab above only handles boolean options; we must still handle non-booleans ourselves.
    ($("#batchSize")[0] as HTMLInputElement).value = String(
      game.opts.batchSize,
    );

    const selectedLang = i18nLang.getLanguage();
    const locales = i18nLang.getAvailableLocales();
    const labels = i18nLang.getAvailableLocaleLabels();
    const langSelector = $("#languageSelector");
    langSelector.empty();
    for (let i = 0; i < locales.length; i++) {
      $("<option />")
        .attr("value", locales[i])
        .text(labels[locales[i]])
        .appendTo(langSelector);
    }
    langSelector.val(selectedLang);

    const selectedNotation = game.opts.notation;
    const notationSelect = $("#notationSelector");
    notationSelect.empty();
    const notations = new KGConfig().statics.notations;
    for (const i in notations) {
      $("<option />")
        .attr("value", notations[i])
        .text($I("opts.notation." + notations[i]))
        .appendTo(notationSelect);
    }
    notationSelect.val(selectedNotation);

    const schemeSelect = $("#schemeToggle");
    schemeSelect.empty();
    for (let i = 0; i < this.allSchemes.length; ++i) {
      const scheme = this.allSchemes[i];
      const option = $("<option />")
        .attr("value", scheme)
        .text($I("opts.theme." + scheme));
      if (game.unlockedSchemes.indexOf(scheme) < 0) {
        if (this.defaultSchemes.indexOf(scheme) >= 0) {
          game.unlockedSchemes.push(scheme);
        } else {
          option
            .html("&nbsp;&nbsp;" + $I("opts.theme." + scheme))
            .attr("disabled", "disabled");
        }
      }
      option.appendTo(schemeSelect);
    }
    schemeSelect.val(game.colorScheme);
  }

  unlockScheme(name: string) {
    if (this.game.unlockedSchemes.indexOf(name) < 0) {
      $("#schemeToggle > option[value=" + name + "]").removeAttr("disabled");
      this.game.msg(
        $I("opts.theme.unlocked") + $I("opts.theme." + name),
        "important",
      );
      this.game.unlockedSchemes.push(name);
    }
  }

  relockSchemes() {
    this.game.unlockedSchemes = this.defaultSchemes;
    this.updateOptions();
  }

  displayAutosave() {
    $("#autosaveTooltip").css("opacity", "1").animate({ opacity: 0 }, 1200);
  }

  getFontSize() {
    //account for themes like sleek that set the default font size to something other than 16
    if (this.fontSize == null) {
      const computedStyle = getComputedStyle(
        document.getElementById("leftColumn") as HTMLElement,
      ).fontSize;
      this.fontSize = parseInt(computedStyle, 10) || 16;
    }
    return this.fontSize;
  }

  zoomUp() {
    this.fontSize = this.getFontSize() + 1;
    this.updateFontSize();
  }
  zoomDown() {
    this.fontSize = this.getFontSize() - 1;
    if (this.fontSize < 1) {
      this.fontSize = 1; //prevent resources text from disappearing altogether
    }
    this.updateFontSize();
  }
  updateFontSize() {
    $("#leftColumn").css("font-size", this.fontSize + "px");
  }

  loadLog() {
    //actually loads log!
    $("#rightTabLog").show();
    $("#logLink").toggleClass("active", true);
    $("#queueLink").toggleClass("active", false);
    $("#rightTabQueue").hide();
  }
  loadQueue() {
    $("#rightTabLog").hide();
    $("#rightTabQueue").show();
    $("#logLink").toggleClass("active", false);
    $("#queueLink").toggleClass("active", true);
  }
  resetConsole() {
    this.game.console.resetState();
  }

  renderFilters() {
    const console = this.game.console,
      filtersDiv = document.getElementById("logFilters") as HTMLElement;

    filtersDiv.replaceChildren();
    let show = false;

    const filtersSorted = Object.keys(console.filters).sort();
    for (const filterIndex in filtersSorted) {
      const fId = filtersSorted[filterIndex];
      if (console.filters[fId].unlocked) {
        this._createFilter(console.filters[fId], fId, filtersDiv);
        show = true;
      }
    }
    $("#logFiltersBlock").toggle(show);
  }

  onLoad() {
    $(document).on("keyup keydown keypress", (e) => {
      /*if (e.altKey){    //firefox shenenigans
                e.preventDefault();
                e.stopPropagation();
            }*/

      this.keyStates = {
        shiftKey: e.shiftKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
      };
    });

    this.updateIndexHTMLLanguage();
  }

  updateIndexHTMLLanguage() {
    $("#save-link").text($I("menu.save"));
    $("#options-link").text($I("menu.options"));
    $("#reset-link").text($I("menu.reset"));
    $("#wipe-link").text($I("menu.wipe"));
    $("#getTheApp-link").text($I("menu.getTheApp"));

    $("#autosaveTooltip").text($I("ui.autosave.tooltip"));
    $("#saveTooltip").text($I("ui.save.tooltip"));
    $("#logLink").text($I("ui.log.link"));
    if (this.game.getFeatureFlag("QUEUE")) {
      $("#queueLink").text($I("ui.queue.link"));
    }
    $("#clearLogHref").text($I("ui.clear.log"));
    $("#logFiltersBlockText").html(
      '[<span id="filterIcon">+</span>] ' + $I("ui.log.filters.block"),
    ); //We don't want to have <span> tags inside the i18n text, so we'll move it here instead.
    $("#pauseBtn").text($I("ui.pause"));
    $("#pauseBtn").attr("title", $I("ui.pause.title"));
    $("#undoBtn").attr("title", $I("ui.undo.title"));
    $(".close").text($I("ui.close"));
    $("#optionLanguage").text($I("ui.option.language"));
    $("#addTranslationLink").text($I("ui.option.language.add"));
    $("#languageApplyLink").text($I("ui.option.language.apply"));
    $("#optionNotation").text($I("ui.option.notation"));
    $("#optionScheme").text($I("ui.option.scheme"));
    $("#schemeRelock").text($I("ui.option.scheme.relock"));
    $("#optionMore").text($I("ui.option.more"));
    $("#optionBatchSize").text($I("ui.option.batch.size"));
    $("#exportButton").attr("value", $I("ui.option.export.button"));
    $("#importButton").attr("value", $I("ui.option.import.button"));
    $("#exportTo").text($I("ui.option.export"));
    $("#exportToSimpleFile").attr("value", $I("ui.option.export.simple.file"));
    $("#exportToFullFile").attr("value", $I("ui.option.export.full.file"));
    $("#exportToText").text($I("ui.option.export.text"));
    $("#closeButton").attr("value", $I("ui.option.close.button"));
    $("#importWarning").text($I("ui.option.import.warning"));
    $("#importFromText").text($I("ui.option.import.from.text"));
    $("#doImportButton").attr("value", $I("ui.option.do.import.button"));
    $("#cancelButton").attr("value", $I("ui.option.cancel.button"));
    $("#appText").text($I("ui.option.app.text"));
    $("#appAndroid").text($I("ui.option.app.android"));
    $("#appIOS").text($I("ui.option.app.ios"));
  }

  _createFilter(filter: LogFilter, fId: string, filtersDiv: HTMLElement) {
    const id = "filter-" + fId;

    const checkbox = document.createElement("input");
    checkbox.id = id;
    checkbox.type = "checkbox";
    checkbox.checked = filter.enabled;
    filtersDiv.appendChild(checkbox);
    checkbox.addEventListener("click", function () {
      filter.enabled = checkbox.checked;
    });

    const label = document.createElement("label");
    label.htmlFor = id;
    label.innerHTML = filter.title;
    filtersDiv.appendChild(label);
    filtersDiv.appendChild(document.createElement("br"));
  }

  renderConsoleLog() {
    const gameConsole = this.game.console,
      messages = gameConsole.messages;

    const gameLog = document.getElementById("gameLog") as HTMLElement;
    if (messages.length === 0) {
      return;
    }

    const messageLatest = messages[messages.length - 1];
    const messagePrevious =
      1 < messages.length ? messages[messages.length - 2] : null;
    const insertDateHeader =
      !messagePrevious ||
      messageLatest.year !== messagePrevious.year ||
      messageLatest.seasonTitle !== messagePrevious.seasonTitle;

    if (!messageLatest.span) {
      const span = document.createElement("span");
      span.className = "msg";
      span.innerHTML = messageLatest.text;
      gameLog.appendChild(span);

      if (messageLatest.type) {
        span.classList.add("type_" + messageLatest.type);
      }
      if (messageLatest.noBullet) {
        span.classList.add("noBullet");
      }
      messageLatest.span = span;
    }

    if (insertDateHeader) {
      //Calling msg will itself trigger another call to renderConsoleLog
      if (!messageLatest.year || !messageLatest.seasonTitle) {
        this.game.console.msg($I("ui.log.link"), "date", null, false);
      } else {
        this.game.console.msg(
          $I("calendar.year.ext", [
            messageLatest.year,
            messageLatest.seasonTitle,
          ]),
          "date",
          null,
          false,
        );
      }
    }

    if (messageLatest.type === "date") {
      gameLog.prepend(messageLatest.span);
      //Skip the housekeeping logic because the function-call stack contains
      // another instance of renderConsoleLog that will take care of it for us.
      //At the moment, the last message in the log is the one we wanted to create--
      // it hasn't been dojo.place'd in its proper spot yet.
      return;
    }
    //------------ else: non-date, non-header messages ------------

    //Place current message immediately below the date header.
    const children = gameLog.childNodes;
    if (children.length <= 1) {
      gameLog.appendChild(messageLatest.span);
    } else {
      gameLog.insertBefore(messageLatest.span, children[1]);
    }

    //Destroy child nodes if there are too many.
    while (gameLog.childNodes.length > gameConsole.maxMessages) {
      (gameLog.lastChild as ChildNode).remove();
    }

    //fade message spans as they get closer to being removed and replaced
    const spans = gameLog.querySelectorAll("span");
    const fadeCount = (this.logMessagesToFade as number) + 1; //add one so the last line is still barely visible
    const fadeStart = gameConsole.maxMessages - fadeCount;
    const fadeInterval = 1 / fadeCount;

    for (let i = fadeStart + 1; i < spans.length; i++) {
      spans[i].style.opacity = String(1 - (i - fadeStart) * fadeInterval);
    }
  }

  notifyLogEvent(_logmsg: ConsoleMessage) {
    // do nothing
  }

  saveExport(encodedData: string, _rawData?: SaveData) {
    const is_chrome = /*window.chrome*/ true;
    if (is_chrome) {
      $("#exportDiv").show();
      $("#exportData").val(encodedData);
      $("#exportData").select();
    } else {
      window.prompt($I("general.copy.to.clipboard.prompt"), encodedData);
    }
  }

  confirm(
    title: string,
    msg: string,
    callbackOk: () => void,
    callbackCancel?: () => void,
  ) {
    if (window.confirm(msg)) {
      callbackOk.apply(window);
    } else if (callbackCancel != undefined) {
      callbackCancel.apply(window);
    }
  }

  prompt(
    title: string,
    defaultValue: string,
    callbackOk: (value: string) => void,
  ) {
    const result = window.prompt(title, defaultValue);
    callbackOk.call(window, result as string);
  }

  //TODO: add dialog and close/bind events
  showDialog(id: string) {
    const container = $("#" + id);
    container.show();

    $(".close", container).click(function () {
      $(".close", container).unbind();
      container.hide();
    });
  }

  displayAppDialog() {
    this.showDialog("appDiv");
  }

  load() {
    // swap to bonfire if the current tab is not visible
    const tabs = this.game.tabs;
    for (let i = 0; i < tabs.length; i++) {
      const tab = tabs[i];
      if (this.activeTabId == tab.tabId) {
        if (!tab.visible) {
          this.activeTabId = tabs[0].tabId as string;
        }
        break;
      }
    }
    this.game.telemetry.logRouteChange(this.activeTabId);

    const uiData = LCstorage["com.nuclearunicorn.kittengame.ui"];
    try {
      const parsed = uiData ? JSON.parse(uiData) : {};

      this.fontSize = parsed.fontSize || 16;
      this.isCenter = parsed.isCenter || false;
    } catch (ex) {
      console.error("unable to load ui data", ex);
    }
    this.updateFontSize();
    this.updateCenter();
  }

  save() {
    LCstorage["com.nuclearunicorn.kittengame.ui"] = JSON.stringify({
      fontSize: this.fontSize,
      isCenter: this.isCenter,
      theme: this.game.colorScheme,
    });
  }

  updateCenter() {
    if (this.isCenter) {
      $("#game").addClass("centered");
      $("#toggleCenterIcon").removeClass("right");
      $("#toggleCenterIcon").addClass("left");
    } else {
      $("#game").removeClass("centered");
      $("#toggleCenterIcon").removeClass("left");
      $("#toggleCenterIcon").addClass("right");
    }
  }

  toggleCenter() {
    this.isCenter = !this.isCenter;
    this.updateCenter();
  }

  isEffectMultiplierEnabled() {
    //console.log(this.keyStates);
    return this.keyStates.shiftKey;
  }

  checkForUpdates() {
    const now = Date.now();

    $.getJSON<{ buildRevision: number }>("build.version.json?=" + now).then(
      (json) => {
        const buildRevision = json.buildRevision;

        if (buildRevision > Number(this.game.telemetry.buildRevision)) {
          $("#newVersion").toggle(true);
        }
      },
    );
  }
}

registerClass("classes.ui.DesktopUI", DesktopUI);
