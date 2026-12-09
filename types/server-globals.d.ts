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

type Server = import("../src/game/Server").Server;

type Telemetry = import("../src/game/Telemetry").Telemetry;
