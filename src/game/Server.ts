type DownloadedSave = { data: string; metadata?: object };

/**
 * Server is a mediator between client and KGNet
 * It supports fetching data about saves, syncing using info, etc
 *
 * Please see toolbar.jsx.js#WLogin widget for rendering part
 */
export class Server {
  // Server datas
  //---->
  showMotd = true;
  motdTitle: string | null = null;
  motdContent: string | null = null;
  //<----

  /**
   * Last known real-world b-coin price, used by hodl mode (game.opts.hodl).
   */
  bcoinPrice = 63918;

  game: GamePage;
  motdContentPrevious: string | null = null;
  motdFreshMessage = false;

  //chiral stuff

  /**
   * KGNet user profile
   * Represents an active session, if not null, all XHR calls will be made
   * using session cookies
   */
  userProfile: UserProfile | null = null;
  /** last chiral client state, kept as pretty-printed JSON for display */
  chiral: string | null = null;

  /**
   * When was the last time save was uploaded to the cloud. (Unix timestamp)
   */
  lastBackup: number | null = null;

  /**
   * Current client snapshot of the save data
   * All operations with the cloud saves should return the save snapshot?
   */
  saveData: CloudSave[] | null = null;

  /**
   * If KS settings are detected in the save, this will be set to true.
   */
  isKSDetected = false;

  constructor(game: GamePage) {
    this.game = game;
  }

  setUserProfile(userProfile: UserProfile | null): void {
    this.userProfile = userProfile;
  }

  /**
   * Terminate the current KGNet session and clear local session state.
   * Returns the jqXHR so callers can chain UI updates.
   */
  logout(): JqXhrLike {
    const self = this;

    return this._xhr("/user/logout/", "POST", {}).always(function () {
      self.userProfile = null;
      self.saveData = null;
    });
  }

  getServerUrl(): string {
    if (this.game.isMobile()) {
      return "https://kittensgame.com";
    }
    const host = window.location.hostname;
    const isLocalhost =
      window.location.protocol == "file:" ||
      host == "localhost" ||
      host == "127.0.0.1";
    if (isLocalhost && !this.game.isMobile()) {
      //if you are running chilar locally you should know what you are doing
      return "http://localhost:7780";
    }
    return "https://kittensgame.com";
  }

  refresh(): void {
    const self = this;

    console.log("Loading server settings...");
    $.ajax({
      cache: false,
      url: "server.json",
      dataType: "json",
      success: function (json) {
        self.showMotd = json.showMotd;
        self.motdTitle = json.motdTitle;
        self.motdContent = json.motdContent;
      },
    })
      .done(function () {
        if (self.motdContentPrevious != self.motdContent) {
          self.motdContentPrevious = self.motdContent;
          self.motdFreshMessage = true;
        }
      })
      .fail(function (err) {
        console.log("Unable to parse server.json configuration:", err);
      });

    //-- fetch UID from KGNet if HTTP session is established ---
    if (!this.userProfile) {
      this.syncUserProfile();
    }
  }

  /**
   * Make an XHR request to KGNet server.
   * Callers attach their own .done/.fail/.always to the returned jqXHR.
   *
   * @param url - relative endpoint URL
   * @param method - defaults to "GET"
   * @param data - post data
   * @returns the jqXHR
   */
  _xhr<T = unknown>(
    url: string,
    method?: "GET" | "POST",
    data?: object,
  ): JqXhrLike<T> {
    const self = this;
    return $.ajax<T>({
      cache: false,
      type: method || "GET",
      dataType: "JSON",
      url: this.getServerUrl() + url,
      xhrFields: {
        withCredentials: true,
      },
      data: data,
    }).fail(function (jqXHR, textStatus) {
      console.error(
        "KGNet request failed:",
        method || "GET",
        url,
        "status:",
        jqXHR.status,
        textStatus,
      );
      if (jqXHR.status == 403) {
        //the HTTP session is gone (expired or revoked), the cached profile no longer reflects reality
        self.setUserProfile(null);
      }
    });
  }

  /**
   * Show a failed KGNet operation in the game log with a human-readable reason.
   * 403 means the session expired; status 0 means the server could not be reached at all.
   *
   * @param i18nKey - operation message with a {0} placeholder for the reason
   */
  _notifyRequestError(i18nKey: string, jqXHR: JQueryErrorResponse): void {
    let reason;
    if (jqXHR.status == 403) {
      reason = $I("ui.kgnet.error.auth");
    } else if (jqXHR.status > 0) {
      reason = $I("ui.kgnet.error.status", [jqXHR.status]);
    } else {
      reason = $I("ui.kgnet.error.network");
    }
    this.game.msg($I(i18nKey, [reason]), "alert");
  }

  /**
   * Fetch user profile from the chiral server,
   * User must be logged in and session cookie should be set beforehead
   */
  syncUserProfile(): void {
    const self = this;

    this._xhr<UserProfile>("/user/", "GET", {}).done(function (resp) {
      if (resp && resp.id) {
        self.setUserProfile(resp);
        self.syncSaveData();
      }
    });
  }

  syncSaveData(): JqXhrLike<CloudSave[]> {
    const self = this;
    return this._xhr<CloudSave[]>("/kgnet/save/", "GET", {}).done(
      function (resp) {
        self.saveData = resp;
      },
    );
  }

  pushSave(): void {
    const self = this,
      game = this.game;

    if (game.isReadOnly()) {
      return;
    }

    game.lastBackup = new Date().getTime();

    const saveData = this.game.save();
    this._xhr<CloudSave[]>("/kgnet/save/upload/", "POST", {
      //pre-parsing guid to avoid checking it on the backend side
      guid: this.game.telemetry.guid,
      saveData: this.game.compressLZData(
        JSON.stringify(saveData, this.game.JSONreplacer),
        true,
      ),
      metadata: {
        calendar: {
          year: game.calendar.year,
          day: game.calendar.day,
        },
      },
    })
      .done(function (resp) {
        game.lastBackup = new Date().getTime();
        self.saveData = resp;
        self.game.msg($I("save.export.msg"));
      })
      .fail(function (jqXHR) {
        self._notifyRequestError("save.export.fail", jqXHR);
      });
  }

  /**
   * @param guid - identifies which cloud save to update
   */
  pushSaveMetadata(guid: string, metadata: SaveMetadata): JqXhrLike {
    const self = this;
    if (this.game.isReadOnly()) {
      return $.Deferred().reject().promise();
    }
    return this._xhr<CloudSave[]>("/kgnet/save/update/", "POST", {
      //pre-parsing guid to avoid checking it on the backend side
      guid: guid,
      metadata: metadata,
    })
      .done(function (resp) {
        self.saveData = resp;
      })
      .fail(function (jqXHR) {
        self._notifyRequestError("save.update.fail", jqXHR);
      });
  }

  /**
   * Fetch your own cloud save without applying it anywhere (see also downloadPreview)
   * loadSave() layers the "overwrite my game with it" part on top.
   * @returns the jqXHR, resolving to {data: string, metadata?: object}
   */
  downloadSave(guid: string): JqXhrLike<DownloadedSave | null> {
    return this._xhr("/kgnet/save/" + guid + "/download/", "GET", {});
  }

  /**
   * Fetch public save based on its shareId
   *
   * @returns the jqXHR, resolving to {data: string, metadata?: object}
   */
  downloadPreview(shareId: string): JqXhrLike<DownloadedSave | null> {
    return this._xhr("/preview/" + shareId + "/save/", "GET", {});
  }

  /**
   * Public sharable URL that goes through KGNET and generates openhost preview card
   */
  getPreviewUrl(shareId: string): string {
    //generate redirect url, backend will verify the host
    const returnPath = window.location.pathname.replace(/[^/]*$/, "");
    return (
      this.getServerUrl() +
      "/preview/" +
      shareId +
      "?r=" +
      encodeURIComponent(returnPath)
    );
  }

  loadSave(guid: string): void {
    const self = this;
    if (this.game.isReadOnly()) {
      return;
    }
    this.downloadSave(guid)
      .done(function (resp) {
        if (!resp || !resp.data) {
          console.error("unable to load game data", resp);
          self.game.msg(
            $I("save.import.fail", [$I("ui.kgnet.error.nodata")]),
            "alert",
          );
          return;
        }
        const data = resp.data;
        LCstorage["com.nuclearunicorn.kittengame.savedata"] = data;
        console.log("load successful?");

        self.game.load();
        self.game.msg($I("save.import.msg"));

        self.game.render();
      })
      .fail(function (jqXHR) {
        self._notifyRequestError("save.import.fail", jqXHR);
      });
  }

  /**
   * "hodl" mode price feed.
   * Fetches the current real-world b-coin price and caches it in this.bcoinPrice
   * (which is persisted in the save file). On any failure we simply keep the last
   * known price, so the feature degrades gracefully when offline or rate-limited.
   *
   * Plain $.ajax, not _xhr: the latter sends credentials, which a wildcard CORS API rejects.
   *
   * @param handler - optional callback invoked with the fresh price
   */
  fetchBcoinPrice(handler?: (price: number) => void): JqXhrLike {
    const self = this;
    return $.ajax<{ bitcoin?: { usd?: unknown } } | null>({
      cache: false,
      type: "GET",
      dataType: "json",
      url: "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd",
    })
      .done(function (resp) {
        const price = resp && resp.bitcoin && resp.bitcoin.usd;
        if (typeof price === "number" && price > 0) {
          self.bcoinPrice = price;
          if (handler) {
            handler(price);
          }
        }
      })
      .fail(function (err) {
        console.log(
          "Unable to fetch b-coin price, keeping last known value",
          self.bcoinPrice,
          err,
        );
      });
  }

  save(saveData: SaveData): void {
    saveData.server = {
      motdContent: this.motdContent,
      bcoinPrice: this.bcoinPrice,
    };
  }

  // TODO: separate getting chiral client status and sending command to a separate component
  sendCommand(command: string): void {
    const self = this;
    if (this.game.isReadOnly()) {
      return;
    }
    this._xhr<{ clientState?: unknown }>(
      "/kgnet/chiral/game/command/",
      "POST",
      {
        command: command,
      },
    ).done(function (resp) {
      if (resp.clientState) {
        self.setChiral(resp);
      }
    });
  }

  setChiral(data: unknown): void {
    this.chiral = JSON.stringify(data, null, 2);
  }
}

registerClass("classes.game.Server", Server);
