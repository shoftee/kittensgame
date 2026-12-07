import * as React from "react";

// A small text-shell command parser (port of the classic dojo class Bash).
interface BashCommands {
  [key: string]: { exec?: () => void };
}

class Bash {
  private commands: BashCommands;
  private prevCommands: string[] = [];
  private prevCommandsIndex = 0;

  constructor(commands: BashCommands) {
    this.commands = commands;
  }

  // Parses and executes the given <input> and returns an updated state object.
  execute(input: string) {
    this.prevCommands.push(input);
    this.prevCommandsIndex = this.prevCommands.length;
  }

  autocomplete(input: string): string | null {
    const tokens = input.split(/ +/);
    const token = tokens.pop() || "";
    const filter = (item: string) => item.indexOf(token) === 0;
    const result = (str: string) => tokens.concat(str).join(" ");

    if (tokens.length === 0) {
      const suggestions = Object.keys(this.commands).filter(filter);
      return suggestions.length === 1 ? result(suggestions[0]) : null;
    }
    return null;
  }

  getPrevCommand(): string | undefined {
    return this.prevCommands[--this.prevCommandsIndex];
  }

  getNextCommand(): string | undefined {
    return this.prevCommands[++this.prevCommandsIndex];
  }

  hasPrevCommand(): boolean {
    return this.prevCommandsIndex !== 0;
  }

  hasNextCommand(): boolean {
    return this.prevCommandsIndex !== this.prevCommands.length - 1;
  }
}

interface WTerminalProps {
  onSubmit: (command: string) => void;
}

// A terminal input with tab autocomplete and enter-to-send.
const WTerminal: React.FC<WTerminalProps> = ({ onSubmit }) => {
  const [command, setCommand] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const bash = React.useMemo(
    () =>
      new Bash({
        help: { exec: () => {} },
        work: {},
        build: {},
        sell: {},
      }),
    [],
  );

  const setCommandValue = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    setCommand(e.target.value);
  };

  const attemptAutocomplete = () => {
    const suggestion = bash.autocomplete(command || "");
    setCommand(suggestion);
  };

  const doSubmit = () => {
    onSubmit(command || "");
  };

  const handleKeyDown = (evt: React.KeyboardEvent) => {
    if (evt.key === "Tab") {
      attemptAutocomplete();
      evt.preventDefault();
    } else if (evt.key === "Enter") {
      doSubmit();
      evt.preventDefault();
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        autoComplete="off"
        onKeyDown={handleKeyDown}
        onChange={setCommandValue}
        value={command ?? ""}
        placeholder="Type 'help' to see the list of all commands"
        style={{ width: "500px" }}
      />
      <a className="link" onClick={doSubmit}>
        send
      </a>
    </div>
  );
};

const WChiral: React.FC<{ game: GamePage }> = ({ game }) => {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  const sendCommand = (command: string) => {
    game.server.sendCommand(command);
  };

  const fr = game.space.getPlanet("furthestRing");
  if (!fr.reached) {
    return null;
  }

  if (game.server.userProfile) {
    return (
      <div>
        <div className="row">
          An alien machine lies here at the End of the Universe.
        </div>
        <div className="row">666 nodes online</div>
        <div className="row">
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {game.server.chiral || ">"}
          </pre>
        </div>
        <div className="row">
          <WTerminal onSubmit={sendCommand} />
        </div>
      </div>
    );
  }

  return <div>The furthest ring is empty and silent</div>;
};

export { Bash, WTerminal };
export default WChiral;
