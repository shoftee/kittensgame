class UIUtils {
  static attachTooltip(
    game: GamePage,
    container: HTMLElement,
    topPosition: number,
    leftPosition: number,
    htmlProvider: () => string,
  ): () => string {
    const gameNode = dojo.byId("game");
    const tooltip = dojo.byId("tooltip");

    const showTooltip = function (e: Event) {
      e.stopPropagation();
      game.tooltipUpdateFunc = function () {
        tooltip.innerHTML = dojo.hitch(game, htmlProvider)();
      };
      game.tooltipUpdateFunc();

      game.tooltipOwnerDomNode = container;

      const pos = $(container).offset();

      // Compensate tooltip position for game container offset.
      const posGame = $(gameNode).offset();
      pos.top -= posGame.top;
      pos.left -= posGame.left;

      pos.top += topPosition;
      pos.left += leftPosition;

      // Prevent tooltip from leaving the window area
      // The 25 here is an arbitrary padding, so that the tooltip doesn't sit right on the window edge.
      const maxTooltipTop =
        $(window).scrollTop() +
        $(window).height() -
        $(tooltip).outerHeight() -
        25;
      const maxTooltipLeft =
        $(window).scrollLeft() +
        $(window).width() -
        $(tooltip).outerWidth() -
        25;

      // Keep position inside expected bounds.
      pos.top = Math.min(pos.top, maxTooltipTop);
      pos.left = Math.min(pos.left, maxTooltipLeft);

      dojo.style(tooltip, "top", pos.top + "px");
      dojo.style(tooltip, "left", pos.left + "px");

      if (tooltip.innerHTML) {
        dojo.style(tooltip, "display", "");
      }
    };

    dojo.connect(container, "onmouseover", this, showTooltip);

    dojo.connect(container, "onmouseout", this, function () {
      UIUtils.hideTooltip(game);
    });

    dojo.connect(container, "onkeydown", this, function (e: KeyboardEvent) {
      if (e.code == "Space") {
        e.stopPropagation();
        e.preventDefault();

        showTooltip(new Event("keydown"));
        tooltip.focus();
      }
    });

    return htmlProvider;
  }

  static hideTooltip(game: GamePage) {
    game.tooltipUpdateFunc = null;
    game.tooltipOwnerDomNode = null;
    dojo.style(dojo.byId("tooltip"), "display", "none");
  }
}

window.UIUtils = UIUtils;

export default UIUtils;
