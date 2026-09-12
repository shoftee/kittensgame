import * as React from "react";

interface WStatsTabProps {
  game: GamePage;
}

interface Row {
  name: string;
  title: string;
  value: string;
}

interface Group {
  title: string;
  stats: Row[];
}

const WStatsTab: React.FC<WStatsTabProps> = ({ game }) => {
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  React.useEffect(() => {
    const handle = subscribe("ui/update", () => forceUpdate());
    return () => {
      unsubscribe(handle);
    };
  }, []);

  const groups: Group[] = game.stats.statGroups.map((statGroup) => ({
    title: statGroup.title,
    stats: statGroup.group.map((stat) => {
      const isRunNumber = stat.name == "totalResets";
      const displayVal = isRunNumber ? Number(stat.val) + 1 : stat.val;

      return {
        name: stat.name,
        title: stat.unlocked ? stat.title : "???",
        value: stat.unlocked
          ? typeof displayVal == "number"
            ? game.getDisplayValueExt(displayVal)
            : String(displayVal)
          : "",
      };
    }),
  }));

  return (
    <div>
      {groups.map((group) => (
        <React.Fragment key={group.title}>
          <h1 dangerouslySetInnerHTML={{ __html: group.title }} />
          <table className="statTable">
            <tbody>
              {group.stats.map((row) => (
                <tr key={row.name}>
                  <td dangerouslySetInnerHTML={{ __html: row.title }} />
                  <td dangerouslySetInnerHTML={{ __html: row.value }} />
                </tr>
              ))}
            </tbody>
          </table>
        </React.Fragment>
      ))}
    </div>
  );
};

declare global {
  interface Window {
    WStatsTab: typeof WStatsTab;
  }
}

window.WStatsTab = WStatsTab;

export default WStatsTab;
