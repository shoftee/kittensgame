/**
 * Read-only save preview.
 *
 * Entered by opening the game with `?saveId=<kgnet guid>`.
 *
 */

export class Preview {
  game: GamePage;
  /** the kgnet share token we are previewing, null outside preview mode */
  saveId: string | null = null;
  /** Cloud metadata for the save, when the backend bothers to send it. */
  meta: { label?: string } | null = null;
  bannerNode: HTMLElement | null = null;

  //----------------------------------------------------------------------------
  // Statics. index.html needs these before a GamePage (and therefore game.preview)
  // exists, so they hang off the constructor rather than the prototype.
  //----------------------------------------------------------------------------

  /** Cloud save ids are guids; anything else is not going into an XHR path. */
  static SAVE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

  constructor(game: GamePage) {
    this.game = game;
  }

  /**
   * Boot the game from a KGNet save instead of localStorage.
   * @param saveId - a share token, not a save guid (guids repeat across accounts)
   */
  boot(saveId: string): void {
    const self = this;

    this.saveId = saveId;
    this.game.previewMode = true;

    this._setLoadingMessage($I("preview.loading"));

    this.game.server
      .downloadPreview(saveId)
      .done(function (resp) {
        if (!resp || !resp.data) {
          self._fail($I("preview.error.empty"));
          return;
        }
        self.meta = resp.metadata || null;
        self._apply(resp.data);
      })
      .fail(function (xhr) {
        self._fail(
          xhr && xhr.status == 404
            ? $I("preview.error.notFound")
            : $I("preview.error.network"),
        );
      });
  }

  /**
   * Hand the downloaded blob to the regular load path. Storage is a detached
   * in-memory shim by this point, so this write goes nowhere near the real save.
   * @param blob - compressed or raw save data, exactly as save() writes it
   */
  _apply(blob: string): void {
    const game = this.game;

    LCstorage["com.nuclearunicorn.kittengame.savedata"] = blob;

    if (!game.load()) {
      return;
    }

    //this should normally go to game.ui, but no other UI will use browser URL for preview
    $("#loadingContainer").hide();
    $("#game").show();
    document.body.classList.add("preview-mode");
    this._lockChrome();

    game.updateKarma();
    game.render();
    game.ui.renderFilters();
    game.ui.onLoad();
    game.start(); //refuses to start the loop in read-only mode, still refreshes tab markers

    this.renderBanner();
    game.msg($I("preview.msg.readonly"), "important");
  }

  /**
   * Strip the top bar links that would mutate a save.
   */
  _lockChrome(): void {
    const ids = [
      "save-link",
      "reset-link",
      "wipe-link",
      "devModeButton",
      "options-link",
    ];

    for (let i = 0; i < ids.length; i++) {
      const node = document.getElementById(ids[i]);
      if (!node || !node.parentNode) {
        continue;
      }
      const separator = node.nextSibling;
      if (
        separator &&
        separator.nodeType == 3 &&
        (separator.nodeValue as string).indexOf("|") >= 0
      ) {
        (separator.parentNode as Node).removeChild(separator);
      }
      node.parentNode.removeChild(node);
    }
  }

  _fail(reason: string): void {
    console.error("preview: unable to load save", this.saveId, reason);
    $("#loadingProgressBar").hide();
    this._setLoadingMessage(reason);
  }

  _setLoadingMessage(html: string): void {
    $("#loadingContainer").show();
    $("#loadingProgressInfo").html(html);
  }

  /**
   * "You are looking at readonly preview" banner
   */
  renderBanner(): void {
    const node = document.getElementById("previewBanner");

    if (!node) {
      return;
    }
    this.bannerNode = node;
    node.replaceChildren();

    const badge = document.createElement("span");
    badge.className = "preview-badge";
    badge.innerHTML = $I("preview.banner.badge");
    node.appendChild(badge);

    const title = document.createElement("span");
    title.className = "preview-title";
    title.innerHTML = this._saveTitle();
    node.appendChild(title);

    const exit = document.createElement("a");
    exit.className = "preview-exit";
    exit.href = "./";
    exit.innerHTML = $I("preview.banner.exit");
    node.appendChild(exit);

    node.style.display = "flex";
  }

  /** @returns the cloud label, falling back to a short guid */
  _saveTitle(): string {
    if (this.meta && this.meta.label) {
      return this.meta.label;
    }
    return this.saveId ? this.saveId.substring(this.saveId.length - 4) : "";
  }

  /**
   * @returns the `?saveId=` value, or null when this is a normal game session
   */
  static getSaveId(): string | null {
    const match = /[?&]saveId=([^&#]*)/.exec(window.location.search);
    if (!match) {
      return null;
    }
    const saveId = decodeURIComponent(match[1]);
    if (!Preview.SAVE_ID_PATTERN.test(saveId)) {
      console.error("preview: skipping invalid saveId", saveId);
      return null;
    }
    return saveId;
  }

  /**
   * Point LCstorage at a detached in-memory object.
   */
  static detachStorage(): void {
    const shim: Record<string, unknown> = {},
      carryOver = [
        "com.nuclearunicorn.kittengame.ui",
        "com.nuclearunicorn.kittengame.language",
      ];

    for (let i = 0; i < carryOver.length; i++) {
      let value = null;
      try {
        value = window.localStorage && window.localStorage[carryOver[i]];
      } catch {
        //private mode / storage disabled - nothing to carry over
      }
      if (value != null) {
        shim[carryOver[i]] = value;
      }
    }

    //the Storage API surface, kept non-enumerable so `for (key in LCstorage)` still sees only keys
    const api: Record<
      string,
      (this: Record<string, unknown>, ...args: string[]) => unknown
    > = {
      getItem: function (key) {
        return this[key] === undefined ? null : this[key];
      },
      setItem: function (key, value) {
        this[key] = String(value);
      },
      removeItem: function (key) {
        delete this[key];
      },
      clear: function () {
        for (const key in this) {
          if (Object.prototype.hasOwnProperty.call(this, key)) {
            delete this[key];
          }
        }
      },
    };
    for (const name in api) {
      Object.defineProperty(shim, name, {
        value: api[name],
        enumerable: false,
        writable: true,
      });
    }

    window.LCstorage = shim;
    console.log("preview: localStorage detached, the local save is safe");
  }
}

registerClass("classes.game.Preview", Preview);
