import * as React from "react";
import clsx from "clsx";

import WToolbarIconContainer from "./WToolbarIconContainer";

interface WLoginFormProps {
  game: GamePage;
}

const WLoginForm: React.FC<WLoginFormProps> = ({ game }) => {
  const [login, setLoginState] = React.useState<string | null>(null);
  const [password, setPasswordState] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  if (isLoading) {
    return <span>Loading...</span>;
  }

  if (game.server.userProfile) {
    const userProfile = game.server.userProfile;
    return (
      <div className="userProfile">
        <img
          src={
            "https://www.gravatar.com/avatar/" +
            (userProfile.email ? md5(userProfile.email) : "n/a") +
            "?s=15"
          }
        />
        <a href="/ui/profile" target="_blank">
          {userProfile.id}
        </a>
        <a
          className="link logout"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setError(null);
            setIsLoading(true);
            game.server.logout().always(() => {
              setLoginState(null);
              setPasswordState(null);
              setIsLoading(false);
            });
          }}
        >
          {$I("ui.kgnet.logout")}
        </a>
      </div>
    );
  }

  const setLogin = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    setLoginState(e.target.value);
  };
  const setPassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    setPasswordState(e.target.value);
  };

  const doLogin = () => {
    setError(null);
    setIsLoading(true);
    $.ajax<UserProfile>({
      cache: false,
      type: "POST",
      dataType: "JSON",
      data: { email: login, password },
      xhrFields: { withCredentials: true },
      url: game.server.getServerUrl() + "/user/login/",
    })
      .done((resp) => {
        if (resp.id) {
          game.server.setUserProfile(resp);
        } else {
          setError(resp.error ?? "Login failed");
        }
      })
      .fail((resp, status) => {
        console.error("something went wrong, resp:", resp, status);
        setError(
          resp.responseText || "There was a problem connecting the server",
        );
      })
      .always(() => setIsLoading(false));
  };

  return (
    <span onClick={(e) => e.stopPropagation()}>
      <div className="row">
        <label htmlFor="kgnet-email">Email:</label>
        <input
          id="kgnet-email"
          type="email"
          onChange={setLogin}
          value={login ?? ""}
        />
      </div>
      <div className="row">
        <label htmlFor="kgnet-password">Password:</label>
        <input
          id="kgnet-password"
          type="password"
          onChange={setPassword}
          value={password ?? ""}
        />
      </div>
      <div className="row">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            doLogin();
          }}
        >
          login
        </a>
        <a target="_blank" href="http://kittensgame.com/ui/register">
          register
        </a>
      </div>
      {error && (
        <div className="row">
          <span className="error">{error}</span>
        </div>
      )}
    </span>
  );
};

const WCloudSaveRecord: React.FC<{
  game: GamePage;
  save: CloudSave;
  closeMenu?: () => void;
}> = ({ game, save, closeMenu }) => {
  const [showActions, setShowActions] = React.useState(false);
  const [isEditable, setIsEditable] = React.useState(false);
  const [linkCopied, setLinkCopied] = React.useState(false);
  const [label, setLabel] = React.useState(save.label);

  /**
   * Read-only preview link for this save.
   * The shareId is generated upon first save upload.
   */
  const copyPreviewLink = () => {
    const copy = (url: string) => {
      const done = () => {
        setLinkCopied(true);
        game.msg(url, "important");
      };
      //clipboard API needs https (or localhost); fall back to just logging the url
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, done);
      } else {
        done();
      }
    };

    if (save.shareId) {
      copy(game.server.getPreviewUrl(save.shareId));
      return;
    }

    game.server
      .pushSaveMetadata(save.guid, { shared: true })
      .then((resp: unknown) => {
        const shared = (resp as CloudSave[]).find((s) => s.guid === save.guid);
        if (shared && shared.shareId) {
          copy(game.server.getPreviewUrl(shared.shareId));
        } else {
          game.msg($I("ui.kgnet.save.share.failed"), "important");
        }
      });
  };

  const bytesToSize = (bytes: number) => {
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    if (bytes == 0) {
      return "0 Byte";
    }
    const i = parseInt(String(Math.floor(Math.log(bytes) / Math.log(1024))));
    return Math.round(bytes / Math.pow(1024, i)) + " " + sizes[i];
  };

  const isActiveSave = save.guid == game.telemetry.guid;
  const guid = save.guid;

  return (
    <div className={clsx("save-record", save.archived && "archived")}>
      <div className="save-record-cell">
        {isEditable ? (
          <input
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                game.server
                  .pushSaveMetadata(save.guid, { label })
                  .then(() => {});
                setIsEditable(false);
              }
            }}
            defaultValue={label}
          />
        ) : (
          <a
            onClick={(e) => {
              e.stopPropagation();
              setIsEditable(!isEditable);
            }}
          >
            {save.label || guid.substring(guid.length - 4, guid.length)}
          </a>
        )}
        {isActiveSave ? " [" + $I("ui.kgnet.save.current") + "]" : ""}
      </div>
      <div className="save-record-cell">
        {save.index
          ? "Year " +
            save.index.calendar.year +
            ", day " +
            save.index.calendar.day
          : "loading..."}
      </div>
      <div className="save-record-cell">
        {save.timestamp
          ? new Date(save.timestamp).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "numeric",
              hourCycle: "h24",
            })
          : "loading..."}
      </div>
      <div className="save-record-cell">{bytesToSize(save.size ?? 0)}</div>
      {isActiveSave && (
        <a
          className="link"
          title="Upload your current game save to the server (this will owerwrite your old cloud save)"
          onClick={(e) => {
            e.stopPropagation();
            game.ui.confirm(
              "[S]ave",
              "This will override [SERVER] save. Y/N",
              () => {
                game.server.pushSave();
                closeMenu?.();
              },
            );
          }}
        >
          {$I("ui.kgnet.save.save")}
        </a>
      )}
      <a
        className="link"
        title="Download a cloud save and apply it to your game (your current data will be lost)"
        onClick={(e) => {
          e.stopPropagation();
          game.ui.confirm(
            "[L]oad",
            "This will override [LOCAL] save. Y/N",
            () => {
              game.server.loadSave(save.guid);
              closeMenu?.();
            },
          );
        }}
      >
        {$I("ui.kgnet.save.load")}
      </a>
      <a
        className="link"
        onClick={(e) => {
          e.stopPropagation();
          setShowActions(!showActions);
        }}
      >
        ..
      </a>
      {showActions && (
        <>
          <a
            onClick={(e) => {
              e.stopPropagation();
              setIsEditable(!isEditable);
            }}
          >
            edit
          </a>
          <a
            onClick={(e) => {
              e.stopPropagation();
              game.server
                .pushSaveMetadata(save.guid, { archived: !save.archived })
                .then(() => {});
            }}
          >
            archive
          </a>
          <a
            title="Copy a read-only preview link to this save"
            onClick={(e) => {
              e.stopPropagation();
              copyPreviewLink();
            }}
          >
            {linkCopied ? "copied!" : "share"}
          </a>
        </>
      )}
    </div>
  );
};

const WCloudSaves: React.FC<{ game: GamePage; closeMenu?: () => void }> = ({
  game,
  closeMenu,
}) => {
  const [isLoading, setIsLoading] = React.useState(false);

  if (!game.server.userProfile) {
    return null;
  }

  const saveData = game.server.saveData;
  let hasActiveSaves = false;
  if (saveData && saveData.length) {
    for (const save of saveData) {
      if (save.guid == game.telemetry.guid) {
        hasActiveSaves = true;
      }
    }
  }

  return (
    <div>
      <div className="save-record-container">
        {saveData && (
          <div className="save-record header">
            <div className="save-record-cell">Id</div>
            <div className="save-record-cell">Save</div>
            <div className="save-record-cell">Last update</div>
            <div className="save-record-cell">Size</div>
            <div className="save-record-cell">Actions</div>
          </div>
        )}
        {saveData &&
          saveData.map((save: CloudSave) => (
            <WCloudSaveRecord
              save={save}
              game={game}
              closeMenu={closeMenu}
              key={save.guid}
            />
          ))}
      </div>
      <div className="save-record-container">
        {saveData && !hasActiveSaves && (
          <div className="save-record">
            <a
              onClick={(e) => {
                e.stopPropagation();
                game.server.pushSave();
                closeMenu?.();
              }}
            >
              Create new save ({game.telemetry.guid})
            </a>
          </div>
        )}
        <div className="save-record">
          <a
            className="link"
            title="Fetch the latest information about your cloud saves from the server. This is a safe operation and it wont change any data."
            onClick={(e) => {
              e.stopPropagation();
              setIsLoading(true);
              game.server.syncSaveData().always(() => setIsLoading(false));
            }}
          >
            {isLoading && "[loading..]"}
            {$I("ui.kgnet.sync")}
          </a>
          {(!saveData || !saveData.length) && (
            <span style={{ paddingTop: "10px" }}>
              {$I("ui.kgnet.instructional")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const WLogin: React.FC<{ game: GamePage }> = ({ game }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const toggleExpanded = () => setIsExpanded(!isExpanded);
  const closeMenu = () => {
    setIsExpanded(false);
  };

  const lastBackup =
    (new Date().getTime() - game.lastBackup) / (1000 * 60 * 60 * 24);

  return (
    <WToolbarIconContainer game={game}>
      <div
        onClick={toggleExpanded}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggleExpanded();
          }
        }}
      >
        <a
          className="kgnet-login-link-container"
          href="#!"
          onClick={(e) => {
            e.preventDefault();
            toggleExpanded();
          }}
        >
          <span
            className={
              "kgnet-login-link status-indicator-" +
              (game.server.userProfile ? "online" : "offline") +
              (lastBackup >= 7 ? " freshMessage" : "")
            }
          >
            <div className="svg-icon user" />
            {game.server.userProfile
              ? $I("ui.kgnet.online")
              : $I("ui.kgnet.login")}
          </span>
        </a>
        {isExpanded && (
          <div className="login-popup button_tooltip tooltip-block">
            <div>
              <div className="last-backup">
                {lastBackup >= 7 && <span className="hazard" />}
                {"Last backup: "}
                {lastBackup.toFixed(1) + " days ago"}
                {lastBackup >= 7 && <span className="hazard" />}
              </div>
              <WLoginForm game={game} />
              <WCloudSaves game={game} closeMenu={closeMenu} />
            </div>
          </div>
        )}
      </div>
    </WToolbarIconContainer>
  );
};

export { WLoginForm, WCloudSaveRecord, WCloudSaves };
export default WLogin;
