import { Tab } from "../components/Tab";

/**
 * Rather than being a true "tab" in the same way that Village or Space or Achievements are tabs,
 * this will be a UI element with a very similar code interface to that of a tab.
 * Although, to the player's eyes, it'll look quite different.
 */
export class SettingsTab extends Tab {
  /**
   * Renders the checkboxes for EACH option.
   * @param _container - Included just to make the signature of this function consistent with all other render functions.
   */
  render(_container: HTMLElement): void {
    //Store references to the DOM elements inside which the options will go:
    const divNormal = $("#booleanOptionsNormal")[0];
    const divExtra = $("#booleanOptionsExtra")[0];

    dojo.empty(divNormal);
    dojo.empty(divExtra);

    this.game.settings.forEach(function (setting) {
      //In dev mode, show all options.
      //Outside of dev mode, hide any options that shouldn't appear on the web version of the game.
      if (!this.game.devMode) {
        if (
          setting.devModeOnly ||
          setting.showOnlyIfKSDetected ||
          !setting.label
        ) {
          return;
        }
      }
      //Render to divNormal or divExtra depending on isExtra flag:
      this.renderSetting(setting.isExtra ? divExtra : divNormal, setting);
    }, this);
  }

  /**
   * Creates everything needed (from the HTML side) to have a functional checkbox option.
   * @param container - The DOM element inside which we'll put everything.
   * @param setting - A metadata object representing the game-option we're rendering.
   */
  renderSetting(container: HTMLElement, setting: SettingOption): void {
    const settingsManager = this.game.settings;
    const checkbox = dojo.create(
      "input",
      {
        id: setting.name + "I", //I for <input>
        type: "checkbox",
        checked: settingsManager.get(setting),
      },
      container,
    );
    const label = dojo.create(
      "label",
      {
        id: setting.name + "L", //L for <label>
        for: setting.name + "I",
        innerHTML: setting.label || setting.mobileTitle || setting.name, //Use setting.name if neither label nor mobileTitle are defined
      },
      container,
    );
    if (setting.devModeOnly) {
      dojo.attr(label, "title", $I("ui.option.dev.mode.only"));
    }
    //Render a "(?)" hint with a game tooltip next to the label, if the setting defines tooltip HTML.
    if (setting.tooltip) {
      const hint = dojo.create(
        "span",
        {
          innerHTML: " (?)",
          style: "cursor: help;",
        },
        container,
      );
      const tooltipHTML = setting.tooltip;
      this.game.ui.attachTooltip(hint, 0, 20, function () {
        return "<div class='option-tooltip'>" + tooltipHTML + "</div>";
      });
    }
    dojo.create("br", {}, container); //Put each option on a separate line.

    //Here is where the magic happens:
    dojo.connect(checkbox, "onclick", this, function (event) {
      const theCheckbox = event.target;
      settingsManager.set(setting, theCheckbox.checked);
      theCheckbox.checked = settingsManager.get(setting);
      if (setting.triggerUpdateUI) {
        this.game.ui.updateOptions();
      }
    });
  }
}

registerClass("com.nuclearunicorn.game.ui.tab.SettingsTab", SettingsTab);
