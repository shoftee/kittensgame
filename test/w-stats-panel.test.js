// Unit tests for the WStatsPanel React function component
// (src/components/WStatsPanel.tsx). The panel is data-only: it takes
// StatGroupView[] props and renders them, so these tests need no game. The
// group-building logic lives in StatsTab.buildGroups (js/stats.js) and is
// pinned by test/stats/stats.test.js.
const React = require("react");
const ReactDOM = require("react-dom");

const WStatsPanel = require("../src/components/WStatsPanel.tsx").default;

function mountPanel(groups) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  ReactDOM.render(React.createElement(WStatsPanel, { groups }), container);
  return container;
}

function unmount(container) {
  ReactDOM.unmountComponentAtNode(container);
  container.remove();
}

describe("WStatsPanel (unit)", () => {
  it("renders one header and one table per group, in order", () => {
    const container = mountPanel([
      { title: "All-Time Stats", stats: [] },
      { title: "Current Game Stats", stats: [] },
    ]);

    const titles = Array.from(container.querySelectorAll("h1")).map(
      (h) => h.textContent,
    );
    expect(titles).toEqual(["All-Time Stats", "Current Game Stats"]);

    const tables = container.querySelectorAll("table.statTable");
    expect(tables.length).toBe(2);
    unmount(container);
  });

  it("renders one row per stat with its title and value", () => {
    const container = mountPanel([
      {
        title: "All-Time Stats",
        stats: [
          { name: "totalKittens", title: "Total Kittens", value: "42" },
          { name: "kittensDead", title: "Kittens Dead", value: "0" },
        ],
      },
    ]);

    const rowPairs = Array.from(
      container.querySelectorAll("table.statTable tr"),
    ).map((tr) => {
      const tds = tr.querySelectorAll("td");
      return { title: tds[0].textContent, value: tds[1].textContent };
    });
    expect(rowPairs).toEqual([
      { title: "Total Kittens", value: "42" },
      { title: "Kittens Dead", value: "0" },
    ]);
    unmount(container);
  });

  it("renders a locked stat as ??? with an empty value cell", () => {
    const container = mountPanel([
      {
        title: "All-Time Stats",
        stats: [{ name: "locked", title: "???", value: "" }],
      },
    ]);

    const firstRow = container.querySelector("table.statTable tr");
    const tds = firstRow.querySelectorAll("td");
    expect(tds[0].textContent).toBe("???");
    expect(tds[1].textContent).toBe("");
    unmount(container);
  });

  it("renders nothing without groups", () => {
    const container = mountPanel([]);
    expect(container.querySelectorAll("h1").length).toBe(0);
    expect(container.querySelectorAll("table").length).toBe(0);
    unmount(container);
  });
});
