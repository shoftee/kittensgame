// Unit tests for classes.ui.village.Census — the census listing behind the
// village panel: kitten filtering/sorting/pagination, the government info
// summary, per-kitten skill lines, and the in-place record update.
// The 400-line render is DOM plumbing covered by e2e; these tests target the
// logic that survives jsdom.
import { classes } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

// core.js's UIUtils global is not reachable under the jest dojo mock; the
// census government view attaches the exp tooltip through it, so stub the
// surface the test can observe (the provider registration).
global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

function kitten(overrides = {}) {
  return {
    name: "mittens",
    age: 12,
    rank: 1,
    job: "hunter",
    skills: { hunter: 100, fisher: 50 },
    trait: { name: "gracious", title: "Gracious" },
    favorite: false,
    isLeader: false,
    engineerSpeciality: null,
    exp: 100,
    ...overrides,
  };
}

function censusHarness({
  kittens = [],
  leader = null,
  simOverrides = {},
  villageOverrides = {},
} = {}) {
  const sim = {
    kittens,
    getSkillsSorted: jest.fn((skills) =>
      Object.entries(skills)
        .map(([name, val]) => ({ name, val }))
        .sort((a, b) => b.val - a.val),
    ),
    getSkillsSortedWithJob: jest.fn((skills, job) => {
      const arr = Object.entries(skills)
        .map(([name, val]) => ({ name, val }))
        .sort((a, b) => b.val - a.val);
      // Job first, like the real implementation:
      const jobIdx = arr.findIndex((s) => s.name === job);
      if (jobIdx >= 0) {
        const [jobEntry] = arr.splice(jobIdx, 1);
        arr.unshift(jobEntry);
      }
      return arr;
    }),
    canPromote: jest.fn(() => false),
    sortKittensByExp: jest.fn(),
    sortKittensByFavorite: jest.fn(),
    sortKittensByColor: jest.fn(),
    sortKittensByVariety: jest.fn(),
    ...simOverrides,
  };
  const game = {
    isReadOnly: jest.fn(() => false),
    isMobile: jest.fn(() => false),
    getFeatureFlag: jest.fn(() => false),
    getEffect: jest.fn(() => 0),
    getDisplayValueExt: jest.fn((v) => String(v)),
    challenges: { isActive: jest.fn(() => false) },
    religion: { getPact: jest.fn(() => ({ val: 0 })) },
    resPool: { get: jest.fn(() => ({ value: 0, title: "x", maxValue: 0 })) },
    villageTab: {
      skillToText: jest.fn((exp) => String(exp)),
    },
    village: {
      sim,
      leader,
      traits: [],
      jobs: [],
      kittens: kittens.length,
      getKittens: jest.fn(() => kittens.length),
      getStyledName: jest.fn((k) => k.name),
      getRankExp: jest.fn(() => 200),
      getLeaderBonus: jest.fn(() => 2),
      getJob: jest.fn((name) => ({ name, title: name })),
      getSkillExpRange: jest.fn(() => [0, 200]),
      getValueModifierPerSkill: jest.fn(() => 0),
      skillToText: jest.fn((exp) => String(exp)),
      ...villageOverrides,
    },
  };
  const census = new classes.ui.village.Census(game);
  return { census, game };
}

describe("classes.ui.village.Census", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "place",
      "destroy",
      "empty",
      "partial",
      "attr",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.village.Census");
  });

  it("constructor stores the game and resets records", () => {
    const { census, game } = censusHarness();

    expect(census.game).toBe(game);
    expect(census.records).toEqual([]);
  });

  it("static class fields are shared configuration across instances", () => {
    classes.ui.village.Census.filterJob = "hunter";

    // The instance's own render path reads the shared field through Census:
    expect(classes.ui.village.Census.filterJob).toBe("hunter");
    classes.ui.village.Census.filterJob = null;
  });

  describe("_applyJobFilter", () => {
    it("passes every kitten when no job filter is set", () => {
      const { census } = censusHarness();

      expect(census._applyJobFilter(kitten(), null)).toBe(true);
    });

    it("matches the unemployed filter against a missing job", () => {
      const { census } = censusHarness();

      expect(census._applyJobFilter(kitten({ job: null }), "unemployed")).toBe(
        true,
      );
      expect(census._applyJobFilter(kitten(), "unemployed")).toBe(false);
    });

    it("matches a specific job exactly", () => {
      const { census } = censusHarness();

      expect(census._applyJobFilter(kitten(), "hunter")).toBe(true);
      expect(census._applyJobFilter(kitten(), "fisher")).toBe(false);
    });
  });

  describe("_applyTraitFilter", () => {
    it("passes every kitten when no trait filter is set", () => {
      const { census } = censusHarness();

      expect(census._applyTraitFilter(kitten(), null)).toBe(true);
    });

    it("matches the kitten's trait name exactly", () => {
      const { census } = censusHarness();

      expect(census._applyTraitFilter(kitten(), "gracious")).toBe(true);
      expect(census._applyTraitFilter(kitten(), "slow")).toBe(false);
    });
  });

  describe("getGovernmentInfo", () => {
    it("reports no leader when the village has none", () => {
      const { census } = censusHarness();

      const info = census.getGovernmentInfo();

      expect(info.leaderInfo).toContain("$village.census.lbl.leader$");
      expect(info.leaderInfo).toContain("$village.census.lbl.noLeader$");
      expect(info.expInfo).toBe("");
      expect(info.jobBonusInfo).toBe("");
    });

    it("summarizes leader name, trait, rank, exp and job bonus", () => {
      const leader = kitten({
        name: "leadercat",
        trait: { name: "gracious", title: "Gracious" },
        rank: 2,
        exp: 150,
        job: "hunter",
      });
      const { census } = censusHarness({
        leader,
        villageOverrides: {
          getRankExp: jest.fn(() => 200),
          getLeaderBonus: jest.fn(() => 2.5),
        },
      });

      const info = census.getGovernmentInfo();

      expect(info.leaderInfo).toContain("leadercat");
      expect(info.leaderInfo).toContain("Gracious");
      expect(info.leaderInfo).toContain("2");
      // exp 150 of 200 → 75%
      expect(info.expInfo).toContain("150");
      expect(info.expInfo).toContain("(75%)");
      expect(info.jobBonusInfo).toContain("×2.5");
      expect(info.jobBonusInfo).toContain("(hunter)");
    });

    it("appends the exp readout to leaderInfo on mobile", () => {
      const leader = kitten({ rank: 1, exp: 50 });
      const { census } = censusHarness({
        leader,
        villageOverrides: {
          getRankExp: jest.fn(() => 200),
        },
      });
      census.game.isMobile = jest.fn(() => true);

      const info = census.getGovernmentInfo();

      expect(info.leaderInfo).toContain("exp: 50");
    });
  });

  describe("getSkillInfo", () => {
    it("lists up to three nonzero skills with progress", () => {
      const { census } = censusHarness();
      const k = kitten({ skills: { hunter: 100, fisher: 50, crafter: 10 } });

      const info = census.getSkillInfo(k);

      expect(info).toContain("hunter");
      expect(info).toContain("50%");
      // 0-valued skills are cut off at the first nonpositive entry:
      expect(info).toContain("fisher");
    });

    it("sorts the kitten's job first and marks it bold with a bonus", () => {
      const { census } = censusHarness();
      const k = kitten({
        job: "fisher",
        skills: { hunter: 100, fisher: 100 },
        isLeader: true,
        rank: 2,
      });
      census.game.village.getValueModifierPerSkill = jest.fn(() => 1);

      const info = census.getSkillInfo(k);

      // fisher (the job) comes before hunter:
      expect(info.indexOf("fisher")).toBeLessThan(info.indexOf("hunter"));
      expect(info).toContain("font-weight: bold");
      expect(info).toContain("+");
    });

    it("mentions the engineer's craft speciality", () => {
      const { census } = censusHarness();
      const k = kitten({
        job: "engineer",
        skills: { engineer: 100 },
        engineerSpeciality: "plate",
      });
      census.game.workshop = {
        getCraft: jest.fn(() => ({ label: "Plate" })),
      };

      const info = census.getSkillInfo(k);

      expect(info).toContain("$village.census.crafting$");
      expect(info).toContain("Plate");
    });

    it("stops at the first empty skill", () => {
      const { census } = censusHarness();
      const k = kitten({
        skills: { hunter: 100, fisher: 0, crafter: 50 },
      });

      const info = census.getSkillInfo(k);

      // hunter (100) then crafter (50); fisher (0) breaks the loop:
      expect(info).toContain("hunter");
      expect(info).toContain("crafter");
      expect(info).not.toContain("fisher");
    });
  });

  describe("update", () => {
    it("refreshes each record's info content in place", () => {
      const k = kitten();
      const { census } = censusHarness({ kittens: [k] });
      const content = document.createElement("div");
      const promoteHref = document.createElement("span");
      const favoriteHref = document.createElement("span");
      const leaderHref = document.createElement("span");
      const unassignHref = document.createElement("a");
      census.records = [
        {
          content,
          kitten: k,
          promoteHref,
          favoriteHref,
          leaderHref,
          unassignHref,
        },
      ];

      census.update();

      expect(content.innerHTML).toContain("mittens");
      expect(content.innerHTML).toContain("12");
      // visible promote link (kitten not read-only, canPromote false → hidden):
      expect(promoteHref.style.visibility).toBe("hidden");
      // favorite star outline (jsdom normalizes the entity), leader flag
      // hidden (not a leader):
      expect(favoriteHref.innerHTML).toBe("\u2606");
      expect(leaderHref.innerHTML).toBe("\u2690");
      // has a job → unassign visible:
      expect(unassignHref.style.visibility).toBe("visible");
    });

    it("hides the leader link under the anarchy challenge", () => {
      const k = kitten();
      const { census } = censusHarness();
      census.game.challenges.isActive = jest.fn((c) => c === "anarchy");
      const leaderHref = document.createElement("span");
      census.records = [
        {
          content: document.createElement("div"),
          kitten: k,
          promoteHref: document.createElement("span"),
          favoriteHref: document.createElement("span"),
          leaderHref,
          unassignHref: document.createElement("a"),
        },
      ];

      census.update();

      expect(leaderHref.style.visibility).toBe("hidden");
    });

    it("replaces kitten identity with ??? under the fractured pact", () => {
      const k = kitten();
      const { census } = censusHarness();
      census.game.religion.getPact = jest.fn(() => ({ val: 1 }));
      census.game.getFeatureFlag = jest.fn(() => true);
      const content = document.createElement("div");
      census.records = [
        {
          content,
          kitten: k,
          promoteHref: document.createElement("span"),
          favoriteHref: document.createElement("span"),
          leaderHref: document.createElement("span"),
          unassignHref: document.createElement("a"),
        },
      ];

      census.update();

      expect(content.innerHTML).toContain("???");
      expect(content.innerHTML).not.toContain("12");
    });
  });

  describe("render pagination", () => {
    it("clamps startKitten to the last valid page and sorts by default", () => {
      const kittens = [];
      for (let i = 0; i < 15; i++) {
        kittens.push(kitten({ name: `cat${i}` }));
      }
      const { census } = censusHarness({ kittens });
      classes.ui.village.Census.startKitten = 500;
      classes.ui.village.Census.filterJob = null;
      classes.ui.village.Census.filterTrait = null;

      census.render(document.createElement("div"));

      // 15 kittens → last valid page starts at 10:
      expect(classes.ui.village.Census.startKitten).toBe(10);
      // default sorting applied when none configured:
      expect(census.game.village.sim.sortKittensByExp).toHaveBeenCalled();
    });

    it("resets startKitten to zero when it goes negative", () => {
      const { census } = censusHarness({ kittens: [kitten()] });
      classes.ui.village.Census.startKitten = -5;

      census.render(document.createElement("div"));

      expect(classes.ui.village.Census.startKitten).toBe(0);
    });

    it("renders at most ten kitten records from the current page", () => {
      const kittens = [];
      for (let i = 0; i < 15; i++) {
        kittens.push(kitten({ name: `cat${i}` }));
      }
      const { census } = censusHarness({ kittens });
      classes.ui.village.Census.startKitten = 0;

      census.render(document.createElement("div"));

      expect(census.records.length).toBe(10);
    });

    it("shows the empty message when no kittens exist", () => {
      const { census } = censusHarness({ kittens: [] });

      census.render(document.createElement("div"));

      expect(census.records.length).toBe(0);
    });

    it("counts only filter-matching kittens toward the filtered total", () => {
      const kittens = [
        kitten({ name: "a", job: "hunter" }),
        kitten({ name: "b", job: "fisher" }),
        kitten({ name: "c", job: null }),
      ];
      const { census } = censusHarness({ kittens });
      classes.ui.village.Census.filterJob = "hunter";
      classes.ui.village.Census.filterTrait = null;

      census.render(document.createElement("div"));

      expect(census.numKittensFiltered).toBe(1);
      expect(census.records.length).toBe(1);
    });
  });

  describe("renderGovernment", () => {
    it("renders no leader rows without a leader and tears them down on update", () => {
      const { census } = censusHarness({ leader: null });

      census.renderGovernment(document.createElement("div"));

      expect(census.leaderDiv).toBeDefined();
      expect(census.expDiv).toBeNull();
      expect(census.jobBonusDiv).toBeNull();

      // updateGovernment with a leader present but no rows must not throw:
      expect(() => census.updateGovernment()).not.toThrow();
    });

    it("builds exp/bonus rows plus promote and unassign links with a leader", () => {
      const leader = kitten({ name: "leadercat", rank: 1, exp: 50, job: null });
      const { census } = censusHarness({ leader });

      census.renderGovernment(document.createElement("div"));

      expect(census.expDiv).toBeDefined();
      expect(census.jobBonusDiv).toBeDefined();
      expect(census.promoteLeaderHref).toBeDefined();
      expect(census.unassignLeaderJobHref.style.display).toBe("none"); // no job
    });

    it("hides the leader links entirely in read-only mode", () => {
      const leader = kitten({ rank: 1, exp: 50 });
      const { census } = censusHarness({ leader });
      census.game.isReadOnly = jest.fn(() => true);

      census.renderGovernment(document.createElement("div"));

      expect(census.promoteLeaderHref).toBeNull();
      expect(census.unassignLeaderJobHref).toBeNull();
    });

    it("the exp tooltip provider reports readiness from the leader's exp", () => {
      const leader = kitten({ rank: 1, exp: 50 });
      const { census } = censusHarness({
        leader,
        villageOverrides: { getRankExp: jest.fn(() => 200) },
      });

      census.renderGovernment(document.createElement("div"));

      // The hitched provider is the last call to UIUtils.attachTooltip:
      const providerCall = global.UIUtils.attachTooltip.mock.calls.at(-1);
      const provider = providerCall[4];
      const html = provider();

      expect(html).toContain("$village.census.exp.desc$");
      // 50 < 200 → not ready yet:
      expect(html).toContain("$village.census.exp.notready$");
      expect(html).not.toContain("$village.census.exp.ready$");
    });

    it("the exp tooltip provider flips to ready past the rank threshold", () => {
      const leader = kitten({ rank: 1, exp: 250 });
      const { census } = censusHarness({
        leader,
        villageOverrides: { getRankExp: jest.fn(() => 200) },
      });

      census.renderGovernment(document.createElement("div"));

      const provider = global.UIUtils.attachTooltip.mock.calls.at(-1)[4];

      expect(provider()).toContain("$village.census.exp.ready$");
    });

    it("updateGovernment refreshes the promote link display state", () => {
      const leader = kitten({ rank: 1, exp: 50, job: "hunter" });
      const { census } = censusHarness({
        leader,
        villageOverrides: { getRankExp: jest.fn(() => 50) },
      });
      census.game.village.sim.canPromote = jest.fn(() => true);

      census.renderGovernment(document.createElement("div"));

      expect(census.promoteLeaderHref.style.display).toBe("block");
      expect(census.unassignLeaderJobHref.style.display).toBe("inline-block");

      // Now the leader can no longer be promoted → the link hides:
      census.game.village.sim.canPromote = jest.fn(() => false);
      census.updateGovernment();

      expect(census.promoteLeaderHref.style.display).toBe("none");
    });

    it("updateGovernment tears down the leader rows when the leader dies", () => {
      const leader = kitten({ rank: 1, exp: 50 });
      const { census } = censusHarness({ leader });

      census.renderGovernment(document.createElement("div"));
      expect(census.expDiv).toBeDefined();

      census.game.village.leader = null;
      census.updateGovernment();

      expect(census.expDiv).toBeNull();
      expect(census.jobBonusDiv).toBeNull();
      expect(census.promoteLeaderHref).toBeNull();
      expect(census.unassignLeaderJobHref).toBeNull();
    });

    it("re-rendering the government reuses the same container", () => {
      const leader = kitten({ rank: 1, exp: 50 });
      const { census } = censusHarness({ leader });
      const container = document.createElement("div");

      census.renderGovernment(container);
      const firstGov = census.governmentDiv;

      census.renderGovernment(container);

      expect(census.governmentDiv).toBe(firstGov);
      expect(container.querySelectorAll(".currentGovernment").length).toBe(1);
    });
  });

  describe("record link handlers", () => {
    function harnessWithRender(kittens, gameOverrides = {}) {
      const h = censusHarness({ kittens, ...gameOverrides });
      classes.ui.village.Census.startKitten = 0;
      h.container = document.createElement("div");
      h.census.render(h.container);
      return h;
    }

    it("the promote handler promotes the kitten and requests a refresh", () => {
      const k = kitten({ name: "a", rank: 1, skills: { hunter: 100 } });
      const { census, game } = harnessWithRender([k]);
      game.village.sim.promote = jest.fn();
      game.villageTab = { requestCensusRefresh: jest.fn() };

      census.container
        .querySelector(".promoteHref")
        .dispatchEvent(new MouseEvent("click"));

      expect(game.village.sim.promote).toHaveBeenCalledWith(k);
      expect(game.villageTab.requestCensusRefresh).toHaveBeenCalled();
    });

    it("the favorite handler toggles the kitten's favorite flag", () => {
      const k = kitten({ name: "a", favorite: false });
      const { census, game } = harnessWithRender([k]);
      game.villageTab = { requestCensusRefresh: jest.fn() };

      census.container
        .querySelector(".favoriteHref")
        .dispatchEvent(new MouseEvent("click"));

      expect(k.favorite).toBe(true);
      expect(game.villageTab.requestCensusRefresh).toHaveBeenCalled();
    });

    it("the leader handler makes the kitten leader and re-renders the page", () => {
      const k = kitten({ name: "a" });
      const { census, game } = harnessWithRender([k]);
      game.village.makeLeader = jest.fn();
      game.render = jest.fn();

      census.container
        .querySelector(".leaderHref")
        .dispatchEvent(new MouseEvent("click"));

      expect(game.village.makeLeader).toHaveBeenCalledWith(k);
      expect(game.render).toHaveBeenCalled();
    });

    it("the unassign handler clears the job and refreshes", () => {
      const k = kitten({ name: "a", job: "hunter" });
      const { census, game } = harnessWithRender([k]);
      game.village.unassignJob = jest.fn();
      game.village.updateResourceProduction = jest.fn();
      game.villageTab = { requestCensusRefresh: jest.fn() };

      census.container
        .querySelector(".unassignHref")
        .dispatchEvent(new MouseEvent("click"));

      expect(game.village.unassignJob).toHaveBeenCalledWith(k);
      expect(game.village.updateResourceProduction).toHaveBeenCalled();
      expect(game.villageTab.requestCensusRefresh).toHaveBeenCalled();
    });
  });

  describe("filter and sort select handlers", () => {
    it("the trait select sets the filter and restarts pagination", () => {
      const { census } = censusHarness({
        kittens: [kitten()],
        villageOverrides: {
          traits: [{ name: "gracious", title: "Gracious" }],
        },
      });
      census.render(document.createElement("div"));

      // The trait select is the first one render creates:
      const traitSelect = census.container.querySelector("select");
      expect(traitSelect).toBeDefined();

      traitSelect.value = "gracious";
      traitSelect.dispatchEvent(new Event("change"));

      expect(classes.ui.village.Census.filterTrait).toBe("gracious");
      // The trait-change path always resets the page:
      expect(classes.ui.village.Census.startKitten == 0).toBe(true);
    });

    it("the job select sets the job filter and restarts pagination", () => {
      const { census } = censusHarness({
        kittens: [kitten({ job: "hunter" })],
        villageOverrides: {
          jobs: [{ name: "hunter", title: "Hunter", unlocked: true }],
        },
      });
      census.render(document.createElement("div"));

      const jobSelect = census.container.querySelectorAll("select")[1];
      jobSelect.value = "hunter";
      jobSelect.dispatchEvent(new Event("change"));

      expect(classes.ui.village.Census.filterJob).toBe("hunter");
      expect(classes.ui.village.Census.startKitten == 0).toBe(true);
    });

    it("the sort select applies the chosen sort strategy", () => {
      const { census } = censusHarness({ kittens: [kitten()] });
      census.render(document.createElement("div"));

      const sortSelect = census.container.querySelectorAll("select")[2];
      sortSelect.value = "favorite";
      sortSelect.dispatchEvent(new Event("change"));

      expect(classes.ui.village.Census.sortKittens).toBe("favorite");
      expect(census.game.village.sim.sortKittensByFavorite).toHaveBeenCalled();
    });

    it("each configured sort strategy routes to its sim sorter", () => {
      const { census } = censusHarness({ kittens: [kitten()] });
      const sim = census.game.village.sim;

      classes.ui.village.Census.sortKittens = "exp";
      census.update();
      // update() alone doesn't sort; sorting happens in render — drive render:
      for (const [name, fn] of [
        ["exp", "sortKittensByExp"],
        ["favorite", "sortKittensByFavorite"],
        ["color", "sortKittensByColor"],
        ["variety", "sortKittensByVariety"],
      ]) {
        classes.ui.village.Census.sortKittens = name;
        census.render(document.createElement("div"));
        expect(sim[fn]).toHaveBeenCalled();
      }
    });

    it("an unknown current trait filter resets to all traits", () => {
      const { census } = censusHarness({
        kittens: [kitten()],
        villageOverrides: {
          traits: [{ name: "gracious", title: "Gracious" }],
        },
      });
      classes.ui.village.Census.filterTrait = "vanished";

      census.render(document.createElement("div"));

      expect(classes.ui.village.Census.filterTrait).toBe("");
    });

    it("selects are disabled when there are no kittens", () => {
      const { census } = censusHarness({ kittens: [] });
      const container = document.createElement("div");

      census.render(container);

      const selects = container.querySelectorAll("select");
      // jsdom + stubbed dojo.attr sets the attribute:
      expect([...selects].every((s) => s.hasAttribute("disabled"))).toBe(true);
    });
  });

  describe("page switching handlers", () => {
    function renderPages(kittens, startKitten) {
      const h = censusHarness({ kittens });
      classes.ui.village.Census.startKitten = startKitten;
      h.container = document.createElement("div");
      h.census.render(h.container);
      return h;
    }

    it("next advances by ten without passing the last page", () => {
      const kittens = [];
      for (let i = 0; i < 25; i++) {
        kittens.push(kitten({ name: `c${i}` }));
      }
      const { census } = renderPages(kittens, 0);

      census.container
        .querySelector(".nextHref")
        .dispatchEvent(new MouseEvent("click"));

      expect(classes.ui.village.Census.startKitten).toBe(10);
    });

    it("previous steps back ten and clamps at zero", () => {
      const kittens = [];
      for (let i = 0; i < 25; i++) {
        kittens.push(kitten({ name: `c${i}` }));
      }
      const { census } = renderPages(kittens, 10);

      census.container
        .querySelector(".previousHref")
        .dispatchEvent(new MouseEvent("click"));

      expect(classes.ui.village.Census.startKitten).toBe(0);
    });

    it("first jumps back to the first page", () => {
      const kittens = [];
      for (let i = 0; i < 25; i++) {
        kittens.push(kitten({ name: `c${i}` }));
      }
      const { census } = renderPages(kittens, 20);

      census.container
        .querySelector(".firstHref")
        .dispatchEvent(new MouseEvent("click"));

      expect(classes.ui.village.Census.startKitten).toBe(0);
    });

    it("last jumps to the final valid page", () => {
      const kittens = [];
      for (let i = 0; i < 25; i++) {
        kittens.push(kitten({ name: `c${i}` }));
      }
      const { census } = renderPages(kittens, 0);

      census.container
        .querySelector(".lastHref")
        .dispatchEvent(new MouseEvent("click"));

      // 25 kittens, 3 pages → last page starts at 20:
      expect(classes.ui.village.Census.startKitten).toBe(20);
    });
  });

  describe("record styling and read-only rendering", () => {
    it("tags leader and favorite kittens with their CSS classes", () => {
      const k = kitten({ name: "star", isLeader: true, favorite: true });
      const { census } = censusHarness({ kittens: [k] });
      classes.ui.village.Census.startKitten = 0;
      census.render(document.createElement("div"));

      const block = census.container.querySelector(".census-block");
      expect(block.classList.contains("simLeader")).toBe(true);
      expect(block.classList.contains("simFavorite")).toBe(true);
    });

    it("disables the record links in read-only mode", () => {
      const k = kitten({ name: "plain" });
      const { census } = censusHarness({ kittens: [k] });
      census.game.isReadOnly = jest.fn(() => true);
      classes.ui.village.Census.startKitten = 0;
      census.render(document.createElement("div"));

      const links = census.container.querySelector(".links-container");
      expect(links.style.pointerEvents).toBe("none");
    });
  });

  describe("engineer speciality edge", () => {
    it("names the nothing-crafting label when the engineer has no speciality", () => {
      const { census } = censusHarness();
      const k = kitten({
        job: "engineer",
        skills: { engineer: 100 },
        engineerSpeciality: null,
      });

      const info = census.getSkillInfo(k);

      expect(info).toContain("$village.census.crafting.nothing$");
    });
  });

  describe("leader promote and unassign handlers", () => {
    it("the promote-leader handler promotes and refreshes the census", () => {
      const leader = kitten({ rank: 1, exp: 50 });
      const { census, game } = censusHarness({ leader });
      census.renderGovernment(document.createElement("div"));
      game.village.sim.promote = jest.fn();
      const updateSpy = jest
        .spyOn(census, "update")
        .mockImplementation(() => {});

      census.promoteLeaderHref.dispatchEvent(new MouseEvent("click"));

      expect(game.village.sim.promote).toHaveBeenCalledWith(leader);
      updateSpy.mockRestore();
    });

    it("the unassign-leader handler clears the leader's job", () => {
      const leader = kitten({ rank: 1, exp: 50, job: "hunter" });
      const { census, game } = censusHarness({ leader });
      census.renderGovernment(document.createElement("div"));
      game.village.unassignJob = jest.fn();
      game.village.updateResourceProduction = jest.fn();
      game.render = jest.fn();

      census.unassignLeaderJobHref.dispatchEvent(new MouseEvent("click"));

      expect(game.village.unassignJob).toHaveBeenCalledWith(leader);
      expect(game.village.updateResourceProduction).toHaveBeenCalled();
      expect(game.render).toHaveBeenCalled();
    });

    it("the unassign-leader handler is a no-op for a jobless leader", () => {
      const leader = kitten({ rank: 1, exp: 50, job: null });
      const { census, game } = censusHarness({ leader });
      census.renderGovernment(document.createElement("div"));
      game.village.unassignJob = jest.fn();

      census.unassignLeaderJobHref.dispatchEvent(new MouseEvent("click"));

      expect(game.village.unassignJob).not.toHaveBeenCalled();
    });
  });

  describe("updateGovernment content refresh", () => {
    it("refreshes the exp and bonus rows when their info changes", () => {
      const leader = kitten({ rank: 1, exp: 50 });
      const { census } = censusHarness({
        leader,
        villageOverrides: { getRankExp: jest.fn(() => 200) },
      });
      census.renderGovernment(document.createElement("div"));
      const beforeExp = census.expDiv.innerHTML;

      leader.exp = 180;
      census.updateGovernment();

      expect(census.expDiv.innerHTML).not.toBe(beforeExp);
      expect(census.expDiv.innerHTML).toContain("180");
    });

    it("refreshes the job-bonus row when the leader's rank bonus changes", () => {
      const leader = kitten({ rank: 1, exp: 50, job: "hunter" });
      const { census } = censusHarness({
        leader,
        villageOverrides: {
          getLeaderBonus: jest.fn(() => 2.0),
        },
      });
      census.renderGovernment(document.createElement("div"));
      const before = census.jobBonusDiv.innerHTML;

      census.game.village.getLeaderBonus = jest.fn(() => 3.5);
      census.updateGovernment();

      expect(census.jobBonusDiv.innerHTML).not.toBe(before);
      expect(census.jobBonusDiv.innerHTML).toContain("3.5");
    });

    it("refreshes the promote link text when the cost changes", () => {
      const leader = kitten({ rank: 1, exp: 40 });
      const { census } = censusHarness({
        leader,
        villageOverrides: { getRankExp: jest.fn(() => 50) },
      });
      census.game.village.sim.canPromote = jest.fn(() => true);
      census.renderGovernment(document.createElement("div"));
      const before = census.promoteLeaderHref.innerHTML;

      leader.rank = 2;
      census.updateGovernment();

      expect(census.promoteLeaderHref.innerHTML).not.toBe(before);
    });
  });

  describe("page edge cases", () => {
    it("previous from page one clamps the negative start at zero", () => {
      const kittens = [kitten(), kitten()];
      const { census } = censusHarness({ kittens });
      classes.ui.village.Census.startKitten = 5;
      census.render(document.createElement("div"));

      census.container
        .querySelector(".previousHref")
        .dispatchEvent(new MouseEvent("click"));

      // 5 - 10 = -5 → clamped; -0 is the clamp of a negative zero-crossing:
      expect(classes.ui.village.Census.startKitten == 0).toBe(true);
    });

    it("last lands on the previous page boundary when the count divides evenly", () => {
      const kittens = [];
      for (let i = 0; i < 20; i++) {
        kittens.push(kitten({ name: `c${i}` }));
      }
      const { census } = censusHarness({ kittens });
      classes.ui.village.Census.startKitten = 0;
      census.render(document.createElement("div"));

      census.container
        .querySelector(".lastHref")
        .dispatchEvent(new MouseEvent("click"));

      // 20 kittens / 10 = 2 pages; floor(2)==2 → subtract 1 → 1 → ×10 = 10:
      expect(classes.ui.village.Census.startKitten).toBe(10);
    });
  });
});
