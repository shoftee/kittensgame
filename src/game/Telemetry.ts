import { IDataStorageAware } from "./IDataStorageAware";

export class Telemetry extends IDataStorageAware {
  /** rfc4122 v4 id identifying this player across saves */
  guid: string;
  game: GamePage;
  /** set by the platform bootstrap from build.version.json */
  buildRevision: string | null = null;
  version: string | null = null;
  errorCount = 0;

  constructor(game: GamePage) {
    super();
    this.guid = this.generateGuid();
    this.game = game;
  }

  // See https://www.ietf.org/rfc/rfc4122.txt, section 4.4
  generateGuid(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
      /[xy]/g,
      function (c) {
        return (
          c == "x" ? (16 * Math.random()) | 0 : (4 * Math.random()) | 8
        ).toString(16);
      },
    );
  }

  save(data: SaveData): void {
    data["telemetry"] = {
      guid: this.guid,
    };
  }

  load(data: SaveData): void {
    if (data["telemetry"]) {
      this.guid = data["telemetry"].guid || this.generateGuid();
    }

    const self = this;

    // FIXME: This really wants to happen before `window.load` is fired, but
    // this script isn't even loaded yet. So the first PageView will not get
    // all this data.
    if (window.newrelic && !this.game.opts.disableTelemetry) {
      // Add a "release" so NR can determine which version of the code was loaded
      // when a JS error was noticed.
      window.newrelic.addRelease(
        "KG",
        this.version + ".r" + this.buildRevision,
      );

      // Log basic information to *all* PageAction and BrowserInteraction events
      // that follow such as game build, uid, etc.
      window.newrelic.setCustomAttribute(
        "buildRevision",
        this.version + ".r" + this.buildRevision,
      );
      window.newrelic.setCustomAttribute("guid", this.guid);

      if (this.game.server.userProfile) {
        window.newrelic.setCustomAttribute(
          "uid",
          this.game.server.userProfile.uid,
        );
      }

      /**
       * Known offenders that folks still use
       */
      window.newrelic.setErrorHandler(function (err: Error) {
        self.game.achievements.unlockBadge("ghostInTheMachine");

        if (self.errorCount >= 100) {
          return true;
        }
        //ban error reporting from https://rawgit.com/mikiso1024/kitten-master/master/kitten_master.js
        if ((err.stack as string).lastIndexOf("mikiso1024") >= 0) {
          return true;
        } else {
          self.errorCount++;
          return false;
        }
      });
    }
  }

  // Use this method to create a new PageAction event
  /**
   * @param payload - decorated with build/uid by the browser agent
   */
  logEvent(eventType: string, payload?: Record<string, unknown>): void {
    payload = payload || {};

    if (this.game.isReadOnly()) {
      return; //previewing someone else's save, none of this is our telemetry to send
    }

    if (window.newrelic && !this.game.opts.disableTelemetry) {
      // This will already be decorated by other common things like game build, uid, etc.
      window.newrelic.addPageAction(eventType, payload);
    }
  }

  /** @param name - the tab the player switched to */
  logRouteChange(name: string): void {
    if (window.newrelic && !this.game.opts.disableTelemetry) {
      // Record the current tab name so the charts look pretty in the NR UI.
      // Normally this is inferred by route changes, but we don't do that, so we
      // need to give the browser agent some hints

      // Set the `browserInteractionName` on BrowserInteraction events
      const interaction = window.newrelic.interaction();
      window.newrelic.setCurrentRouteName(name);
      interaction.save();

      // Make a new PageAction event
      this.logEvent("routeChange", { name: name });
    }
  }
}

registerClass("classes.game.Telemetry", Telemetry);
