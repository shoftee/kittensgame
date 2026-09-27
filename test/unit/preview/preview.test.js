// Unit tests for classes.game.Preview — the read-only save-preview
// controller: boots a KGNet-shared save into the detached storage shim,
// locks the mutating chrome, renders the banner, and validates ?saveId=.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";

// The jest dojo mock leaves byId undefined; give it a node factory the
// tests can seed with the ids Preview looks up.
const byIdNodes = {};
let restoreDojo;

beforeEach(() => {
  restoreDojo = installDojoStubs("create", "classes", "style", "empty");
  for (const key of Object.keys(byIdNodes)) {
    delete byIdNodes[key];
  }
  dojo.byId = (id) => byIdNodes[id] || null;
});
afterEach(() => {
  delete dojo.byId;
  restoreDojo();
  jest.restoreAllMocks();
});

function newGame(overrides = {}) {
  return {
    previewMode: false,
    load: jest.fn(() => true),
    updateKarma: jest.fn(),
    render: jest.fn(),
    start: jest.fn(),
    ui: { renderFilters: jest.fn(), onLoad: jest.fn() },
    msg: jest.fn(),
    server: {
      downloadPreview: jest.fn(() => {
        const deferred = {
          done: (cb) => {
            deferred._done = cb;
            return deferred;
          },
          fail: (cb) => {
            deferred._fail = cb;
            return deferred;
          },
        };
        return deferred;
      }),
    },
    ...overrides,
  };
}

describe("classes.game.Preview", () => {
  it("is registered under its dotted path", () => {
    expectRegistered("classes.game.Preview");
  });

  it("constructor stores the game reference", () => {
    const game = newGame();

    expect(new classes.game.Preview(game).game).toBe(game);
  });

  describe("statics", () => {
    it("expose the save id pattern and helpers on the constructor", () => {
      expect(classes.game.Preview.SAVE_ID_PATTERN).toBeInstanceOf(RegExp);
      expect(typeof classes.game.Preview.getSaveId).toBe("function");
      expect(typeof classes.game.Preview.detachStorage).toBe("function");
    });

    it("getSaveId returns null without a saveId in the url", () => {
      expect(classes.game.Preview.getSaveId()).toBeNull();
    });

    it("detachStorage points LCstorage at a fresh Storage-like shim", () => {
      const original = window.LCstorage;
      const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});

      classes.game.Preview.detachStorage();

      expect(window.LCstorage).toBeDefined();
      expect(window.LCstorage).not.toBe(original);
      expect(window.LCstorage.getItem("nothing")).toBeNull();
      expect(window.LCstorage).not.toHaveProperty("nothing");

      expect(logSpy).toHaveBeenCalledWith(
        "preview: localStorage detached, the local save is safe",
      );
      logSpy.mockRestore();

      window.LCstorage = original;
    });
  });

  describe("boot", () => {
    it("enters preview mode and downloads the shared save", () => {
      const game = newGame();
      const preview = new classes.game.Preview(game);

      preview.boot("token1234");

      expect(preview.saveId).toBe("token1234");
      expect(game.previewMode).toBe(true);
      expect(game.server.downloadPreview).toHaveBeenCalledWith("token1234");
    });

    it("applies the downloaded blob through the regular load path", () => {
      const game = newGame();
      const preview = new classes.game.Preview(game);

      preview.boot("token1234");
      game.server.downloadPreview.mock.results[0].value._done({
        data: "save-blob",
        metadata: { label: "my cloud save" },
      });

      expect(global.LCstorage["com.nuclearunicorn.kittengame.savedata"]).toBe(
        "save-blob",
      );
      expect(game.load).toHaveBeenCalledTimes(1);
      expect(game.render).toHaveBeenCalled();
      expect(game.ui.renderFilters).toHaveBeenCalled();
      expect(game.ui.onLoad).toHaveBeenCalled();
      expect(game.start).toHaveBeenCalled();
      expect(preview.meta).toEqual({ label: "my cloud save" });
      expect(game.msg).toHaveBeenCalled();
    });

    it("fails with the empty-response message when the blob is missing", () => {
      const game = newGame();
      const preview = new classes.game.Preview(game);
      const setSpy = jest.spyOn(preview, "_setLoadingMessage");
      const consoleError = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      preview.boot("token1234");
      game.server.downloadPreview.mock.results[0].value._done(null);

      expect(game.load).not.toHaveBeenCalled();
      expect(setSpy).toHaveBeenCalled();
      expect(consoleError).toHaveBeenCalledWith(
        "preview: unable to load save",
        "token1234",
        "$preview.error.empty$",
      );
      consoleError.mockRestore();
    });

    it("fails with the not-found message on a 404", () => {
      const game = newGame();
      const preview = new classes.game.Preview(game);
      const failSpy = jest.spyOn(preview, "_fail");
      const consoleError = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      preview.boot("token1234");
      game.server.downloadPreview.mock.results[0].value._fail({
        status: 404,
      });

      expect(game.load).not.toHaveBeenCalled();
      expect(failSpy).toHaveBeenCalled();
      expect(consoleError).toHaveBeenCalledWith(
        "preview: unable to load save",
        "token1234",
        "$preview.error.notFound$",
      );
      consoleError.mockRestore();
    });

    it("fails with the network message on other errors", () => {
      const game = newGame();
      const preview = new classes.game.Preview(game);
      const failSpy = jest.spyOn(preview, "_fail");
      const consoleError = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      preview.boot("token1234");
      game.server.downloadPreview.mock.results[0].value._fail({
        status: 500,
      });

      expect(game.load).not.toHaveBeenCalled();
      expect(failSpy).toHaveBeenCalled();
      expect(consoleError).toHaveBeenCalledWith(
        "preview: unable to load save",
        "token1234",
        "$preview.error.network$",
      );
      consoleError.mockRestore();
    });

    it("aborts quietly when load() rejects the blob", () => {
      const game = newGame({ load: jest.fn(() => false) });
      const preview = new classes.game.Preview(game);

      preview.boot("token1234");
      game.server.downloadPreview.mock.results[0].value._done({
        data: "bad blob",
      });

      expect(game.render).not.toHaveBeenCalled();
      expect(game.start).not.toHaveBeenCalled();
    });
  });

  describe("_lockChrome", () => {
    it("removes the mutating top-bar links and their separators", () => {
      const parent = document.createElement("div");
      document.body.appendChild(parent);
      const save = document.createElement("a");
      save.id = "save-link";
      parent.appendChild(save);
      parent.appendChild(document.createTextNode(" | "));
      const log = document.createElement("a");
      log.id = "log-link";
      parent.appendChild(log);

      const preview = new classes.game.Preview(newGame());
      byIdNodes["save-link"] = save;

      preview._lockChrome();

      expect(save.parentNode).toBeNull();
      expect(log.parentNode).toBe(parent);
      expect(parent.textContent).not.toContain("|");
    });
  });

  describe("renderBanner", () => {
    it("builds badge, title and exit link into the banner node", () => {
      const banner = document.createElement("div");
      banner.id = "previewBanner";
      byIdNodes["previewBanner"] = banner;

      const preview = new classes.game.Preview(newGame());
      preview.saveId = "token1234";
      preview.meta = { label: "cloud label" };

      preview.renderBanner();

      expect(preview.bannerNode).toBe(banner);
      expect(banner.style.display).toBe("flex");
      expect(banner.querySelector(".preview-badge")).not.toBeNull();
      expect(banner.querySelector(".preview-title").innerHTML).toBe(
        "cloud label",
      );
      expect(banner.querySelector(".preview-exit")).not.toBeNull();
    });

    it("falls back to the saveId tail when there is no cloud label", () => {
      const banner = document.createElement("div");
      byIdNodes["previewBanner"] = banner;

      const preview = new classes.game.Preview(newGame());
      preview.saveId = "token1234";
      preview.meta = null;

      preview.renderBanner();

      expect(banner.querySelector(".preview-title").innerHTML).toBe("1234");
    });

    it("does nothing when the page has no banner node", () => {
      const preview = new classes.game.Preview(newGame());

      preview.renderBanner();

      expect(preview.bannerNode).toBeNull();
    });
  });

  describe("_saveTitle", () => {
    it("prefers the cloud label", () => {
      const preview = new classes.game.Preview(newGame());
      preview.meta = { label: "label wins" };
      preview.saveId = "token1234";

      expect(preview._saveTitle()).toBe("label wins");
    });

    it("falls back to the last four characters of the save id", () => {
      const preview = new classes.game.Preview(newGame());
      preview.meta = null;
      preview.saveId = "token1234";

      expect(preview._saveTitle()).toBe("1234");
    });

    it("returns an empty string without a save id", () => {
      const preview = new classes.game.Preview(newGame());
      preview.meta = null;
      preview.saveId = null;

      expect(preview._saveTitle()).toBe("");
    });
  });
});
