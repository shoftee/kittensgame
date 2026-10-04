/** A KGNet user profile as returned by the server (game.js server module).
 *  game.js documents it as {uid, id} plus pass-through server fields. */
interface UserProfile {
  id: string;
  uid?: string;
  email?: string;
  /** Set when the login request failed instead of returning a profile. */
  error?: string;
}

/** A cloud-save entry in server.saveData. */
interface CloudSave {
  guid: string;
  label?: string;
  archived?: boolean;
  size?: number;
  timestamp?: number;
  index?: {
    calendar: {
      year: number;
      day: number;
    };
  };
  shareId?: string;
}

interface SaveMetadata {
  /** Display label shown in the cloud saves list. */
  label?: string;
  /** Archived saves are hidden from the main list. */
  archived?: boolean;
  /** Generates the read-only preview shareId on first set. */
  shared?: boolean;
}

interface Server {
  /** Null when logged out. */
  userProfile: UserProfile | null;
  /** Null until the first syncSaveData() succeeds. */
  saveData: CloudSave[] | null;
  /** POST /user/logout/; clears userProfile + saveData. */
  logout(): JqXhrLike;
  getServerUrl(): string;
  setUserProfile(userProfile: UserProfile): void;
  /**
   * Update cloud-save metadata; rejected promise in read-only mode.
   * Metadata keys are optional flags: { label?, archived?, shared? }.
   */
  pushSaveMetadata(guid: string, metadata: SaveMetadata): JqXhrLike;
  /** Public read-only preview URL for a shared save. */
  getPreviewUrl(shareId: string): string;
  pushSave(): void;
  /** Download the save and overwrite the local game with it. */
  loadSave(guid: string): void;
  syncSaveData(): JqXhrLike<CloudSave[]>;
  /** POST /kgnet/chiral/game/command/; no-op in read-only mode. */
  sendCommand(command: string): void;
  /** Last chiral client response, rendered by the terminal UI. */
  chiral?: string;
}

interface Telemetry {
  /** Persistent client identifier sent with cloud-save uploads. */
  guid: string;
  /** Records a New Relic page action unless telemetry is disabled or read-only. */
  logEvent(eventType: string, payload?: Record<string, unknown>): void;
}
