import clsx from "clsx";
import * as React from "react";

import { useContextForceUpdate } from "./ForceUpdateContext";
import WPanel from "./WPanel";
import WTooltipContent from "./WTooltipContent";

const censusState = {
  filterJob: null as string | null,
  filterTrait: null as string | null,
  sortKittens: null as string | null,
  startKitten: 0,
};

function applyJobFilter(kitten: GamePop, filter: string | null): boolean {
  if (!filter) {
    return true;
  }
  if (filter === "unemployed") {
    return !kitten.job;
  }
  return kitten.job === filter;
}

function applyTraitFilter(kitten: GamePop, filter: string | null): boolean {
  if (!filter) {
    return true;
  }
  return kitten.trait.name === filter;
}

function getSkillRows(kitten: GamePop) {
  const skillsArr = kitten.job
    ? game.village.sim.getSkillsSortedWithJob(kitten.skills, kitten.job)
    : game.village.sim.getSkillsSorted(kitten.skills);

  const rows = [];
  for (let j = 0; j < Math.min(skillsArr.length, 3); j++) {
    const exp = skillsArr[j].val;

    if (exp <= 0 || typeof exp == "undefined") {
      break;
    }

    const skillExp = game.village.getSkillExpRange(exp);
    const prevExp = skillExp[0];
    const nextExp = skillExp[1];

    const expDiff = exp - prevExp;
    const expRequried = nextExp - prevExp;

    const expPercent = (expDiff / expRequried) * 100;

    let bonus = "";
    if (skillsArr[j].name == kitten.job) {
      const mod = game.village.getValueModifierPerSkill(
        kitten.skills[kitten.job],
        game.getEffect("masterSkillMultiplier"),
        game.getEffect("skillMultiplier"),
      );

      let skillBonus =
        mod > 0 && kitten.isLeader
          ? game.village.getLeaderBonus(kitten.rank) * (mod + 1) - 1
          : mod;

      skillBonus =
        skillBonus > 0 && !kitten.isLeader && game.village.leader
          ? (game.village.getLeaderBonus(game.village.leader.rank) *
              game.getEffect("boostFromLeader") +
              1) *
              (skillBonus + 1) -
            1
          : skillBonus;
      skillBonus = skillBonus * 100;
      bonus = skillBonus > 0 ? " +" + skillBonus.toFixed(0) + "%" : "";
    }

    let craft = "";
    if (kitten.job == "engineer" && j == 0) {
      craft = $I("village.census.crafting") + " ";
      if (kitten.engineerSpeciality) {
        craft += game.workshop.getCraft(kitten.engineerSpeciality).label;
      } else {
        craft += $I("village.census.crafting.nothing");
      }
    }

    rows.push({
      name: skillsArr[j].name,
      expTitle: exp.toFixed(2),
      bold: skillsArr[j].name == kitten.job,
      title: game.village.getJob(skillsArr[j].name)!.title,
      bonus,
      tier: game.villageTab.skillToText(exp),
      percent: expPercent.toFixed(),
      craft,
    });
  }

  return rows;
}

const WCensusSkills: React.FC<{ kitten: GamePop }> = ({ kitten }) => (
  <>
    {getSkillRows(kitten).map((row) => (
      <React.Fragment key={row.name}>
        <span
          className={clsx("skill", row.bold && "job-skill")}
          title={row.expTitle}
        >
          {row.title}
          {row.bonus}
          {" ("}
          {row.tier} {row.percent}%{") "}
          {row.craft}
        </span>
        <br />
      </React.Fragment>
    ))}
  </>
);

const WCensusBlock: React.FC<{ kitten: GamePop }> = ({ kitten }) => {
  const forceUpdate = useContextForceUpdate();
  const isAnarchyActive = game.challenges.isActive("anarchy");
  const isReadOnly = game.isReadOnly();
  const sim = game.village.sim;
  const hidden = Boolean(
    game.religion.getPact("fractured").val &&
    game.getFeatureFlag("MAUSOLEUM_PACTS"),
  );
  const promotable = !isReadOnly && sim.canPromote(kitten);
  const unassignable = !isReadOnly && kitten.job;

  return (
    <div
      className={clsx(
        "census-block",
        kitten.isLeader && "simLeader",
        kitten.favorite && "simFavorite",
      )}
    >
      <div className="census-content">
        <div className="info">
          <span
            dangerouslySetInnerHTML={{
              __html: game.village.getStyledName(kitten),
            }}
          />
          {", "}
          {hidden ? "???" : kitten.age} {$I("village.census.age")}
          {", "}
          {hidden ? "???" : kitten.trait["title"]}
          {kitten.rank > 0 && (
            <>
              {" ("}
              {$I("village.census.rank")} {kitten.rank})
            </>
          )}
        </div>
        <WCensusSkills kitten={kitten} />
      </div>
      <div className={clsx("links-container", isReadOnly && "read-only")}>
        <span
          className={clsx("btn modern promoteHref", !promotable && "invisible")}
          title={$I("village.census.btn.promote")}
          onClick={() => {
            sim.promote(kitten);
            forceUpdate();
          }}
        >
          ^
        </span>
        <span
          className="btn modern favoriteHref"
          title={$I("village.census.btn.favorite")}
          onClick={() => {
            kitten.favorite = !kitten.favorite;
            forceUpdate();
          }}
        >
          {kitten.favorite ? "★" : "☆"}
        </span>
        <span
          className={clsx(
            "btn modern leaderHref",
            isAnarchyActive && "invisible",
          )}
          title={$I("village.census.btn.leader")}
          onClick={() => {
            game.village.makeLeader(kitten);
            game.render();
          }}
        >
          {kitten.isLeader ? "⚑" : "⚐"}
        </span>
        <a
          href="#"
          className={clsx("unassignHref", !unassignable && "invisible")}
          onClick={(event) => {
            event.preventDefault();
            game.village.unassignJob(kitten);
            game.village.updateResourceProduction();
            forceUpdate();
          }}
        >
          {$I("village.btn.unassign.job")}
        </a>
      </div>
    </div>
  );
};

const WVillageCensusPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const expRef = React.useRef<HTMLDivElement>(null);
  const sim = game.village.sim;
  const isAnarchyActive = game.challenges.isActive("anarchy");
  const isReadOnly = game.isReadOnly();

  const traitListed = game.village.traits.some(
    (trait) => trait.name === censusState.filterTrait,
  );
  if (censusState.filterTrait && !traitListed) {
    censusState.filterTrait = "";
  }

  switch (censusState.sortKittens) {
    case "favorite":
      sim.sortKittensByFavorite();
      break;
    case "color":
      sim.sortKittensByColor();
      break;
    case "variety":
      sim.sortKittensByVariety();
      break;
    default:
      sim.sortKittensByExp();
  }

  const matching = sim.kittens.filter(
    (kitten) =>
      applyJobFilter(kitten, censusState.filterJob) &&
      applyTraitFilter(kitten, censusState.filterTrait),
  );
  const numKittensFiltered = matching.length;

  const maxStart = Math.ceil(numKittensFiltered / 10 - 1) * 10;
  censusState.startKitten = Math.min(censusState.startKitten, maxStart);
  if (censusState.startKitten < 0) {
    censusState.startKitten = 0;
  }

  const visibleKittens = matching
    .slice()
    .reverse()
    .slice(censusState.startKitten, censusState.startKitten + 10);

  const pageNumber = Math.floor(censusState.startKitten / 10) + 1;
  const numPages = Math.ceil(numKittensFiltered / 10);

  const goLastPage = () => {
    censusState.startKitten = numKittensFiltered / 10;
    if (Math.floor(censusState.startKitten) == censusState.startKitten) {
      censusState.startKitten -= 1;
    }
    censusState.startKitten = Math.floor(censusState.startKitten) * 10;
    forceUpdate();
  };
  const goNextPage = () => {
    if (numKittensFiltered - 10 > censusState.startKitten) {
      censusState.startKitten += 10;
    }
    forceUpdate();
  };
  const goFirstPage = () => {
    censusState.startKitten = 0;
    forceUpdate();
  };
  const goPreviousPage = () => {
    censusState.startKitten -= 10;
    if (censusState.startKitten < 0) {
      censusState.startKitten = 0;
    }
    forceUpdate();
  };

  const leader = game.village.leader;

  return (
    <WPanel
      manager={game.village}
      title={$I("village.panel.census")}
      visible={game.science.get("civil").researched}
    >
      {!isAnarchyActive && (
        <div className="currentGovernment">
          <div className="currentLeader">
            <span>{$I("village.census.lbl.leader")}:</span>{" "}
            {leader ? (
              <>
                <span
                  dangerouslySetInnerHTML={{
                    __html: game.village.getStyledName(leader, true),
                  }}
                />
                {", "}
                {leader.trait.name == "none"
                  ? $I("village.census.trait.none")
                  : `${leader.trait.title} (${$I(
                      "village.bonus.desc." + leader.trait.name,
                    )})`}
                {" ["}
                {$I("village.census.rank")} {leader.rank}
                {"]"}
                {game.isMobile() && (
                  <>
                    <br />
                    {"exp: " + game.getDisplayValueExt(leader.exp)}
                  </>
                )}
              </>
            ) : (
              $I("village.census.lbl.noLeader")
            )}
          </div>
          {leader && (
            <React.Fragment>
              <div ref={expRef} className="currentLeader current-leader-exp">
                {"exp: " + game.getDisplayValueExt(leader.exp)}
                {Math.floor(game.village.getRankExp(leader.rank)) >
                  leader.exp &&
                  " (" +
                    Math.floor(
                      (100 * leader.exp) /
                        Math.floor(game.village.getRankExp(leader.rank)),
                    ) +
                    "%)"}
              </div>
              <div className="currentLeader">
                {leader.rank > 0 && (
                  <>
                    {$I("village.job.bonus")}: ×
                    {game.village.getLeaderBonus(leader.rank).toFixed(1)}
                    {leader.job &&
                      " (" + game.village.getJob(leader.job)!.title + ")"}
                  </>
                )}
              </div>
              {!isReadOnly && (
                <React.Fragment>
                  <a
                    href="#"
                    className={clsx(
                      "census-promote",
                      !sim.canPromote(leader) && "hidden",
                    )}
                    onClick={(event) => {
                      event.preventDefault();
                      sim.promote(leader);
                      forceUpdate();
                    }}
                  >
                    {$I("village.census.leader.propmote", [
                      game.getDisplayValueExt(
                        Math.round(game.village.getRankExp(leader.rank)),
                      ),
                      25 * (leader.rank + 1),
                    ])}
                  </a>
                  <a
                    href="#"
                    className={clsx("census-unassign", !leader.job && "hidden")}
                    onClick={(event) => {
                      event.preventDefault();
                      if (leader.job) {
                        game.village.unassignJob(leader);
                        game.village.updateResourceProduction();
                        game.render();
                      }
                    }}
                  >
                    {$I("village.btn.unassign")}
                  </a>
                </React.Fragment>
              )}
              <WTooltipContent target={expRef} left={150}>
                {() => {
                  const currentLeader = game.village.leader;
                  if (!currentLeader) {
                    return $I("village.census.exp.desc");
                  }
                  const nextRank = Math.floor(
                    game.village.getRankExp(currentLeader.rank),
                  );
                  return (
                    <>
                      {$I("village.census.exp.desc")}
                      <br />
                      {nextRank > currentLeader.exp
                        ? $I("village.census.exp.notready")
                        : $I("village.census.exp.ready")}
                    </>
                  );
                }}
              </WTooltipContent>
            </React.Fragment>
          )}
        </div>
      )}
      <div className="censusFilters">
        <select
          value={censusState.filterTrait ?? ""}
          disabled={sim.kittens.length == 0}
          onChange={(event) => {
            censusState.filterTrait = event.target.value || null;
            censusState.startKitten = 0;
            forceUpdate();
          }}
        >
          <option value="">{$I("village.trait.filter.all")}</option>
          {game.village.traits.map((trait) => (
            <option key={trait.name} value={trait.name}>
              {trait.title}
            </option>
          ))}
        </select>
        <select
          value={censusState.filterJob ?? ""}
          disabled={sim.kittens.length == 0}
          onChange={(event) => {
            censusState.filterJob = event.target.value || null;
            censusState.startKitten = 0;
            forceUpdate();
          }}
        >
          <option value="">{$I("village.census.filter.all")}</option>
          {game.village.jobs
            .filter((job) => job.unlocked)
            .map((job) => (
              <option key={job.name} value={job.name}>
                {job.title}
              </option>
            ))}
          <option value="unemployed">
            {$I("village.census.filter.unemployed")}
          </option>
        </select>
        <select
          value={censusState.sortKittens ?? "exp"}
          disabled={sim.kittens.length == 0}
          onChange={(event) => {
            censusState.sortKittens = event.target.value || null;
            censusState.startKitten = 0;
            forceUpdate();
          }}
        >
          <option value="exp">{$I("village.census.sort.exp")}</option>
          <option value="favorite">{$I("village.census.sort.favorite")}</option>
          <option value="color">{$I("village.census.sort.color")}</option>
          <option value="variety">{$I("village.census.sort.variety")}</option>
        </select>
      </div>
      {visibleKittens.map((kitten) => (
        <WCensusBlock key={sim.kittens.indexOf(kitten)} kitten={kitten} />
      ))}
      {visibleKittens.length == 0 ? (
        <span className="census-empty">
          {$I(
            game.village.getKittens() == 0
              ? "village.census.no.kittens"
              : "village.census.no.kittens.filtered",
          )}
        </span>
      ) : (
        <div className="census-page-nav">
          {$I("village.census.page", [pageNumber, numPages])}
          <a
            href="#"
            className={clsx(
              "lastHref",
              !(pageNumber < numPages) && "invisible",
            )}
            onClick={(event) => {
              event.preventDefault();
              goLastPage();
            }}
          >
            {">>"}
          </a>
          <a
            href="#"
            className={clsx(
              "nextHref",
              !(pageNumber < numPages) && "invisible",
            )}
            onClick={(event) => {
              event.preventDefault();
              goNextPage();
            }}
          >
            {$I("village.btn.next")}
          </a>
          <a
            href="#"
            className={clsx("firstHref", !(pageNumber > 1) && "invisible")}
            onClick={(event) => {
              event.preventDefault();
              goFirstPage();
            }}
          >
            {"<<"}
          </a>
          <a
            href="#"
            className={clsx("previousHref", !(pageNumber > 1) && "invisible")}
            onClick={(event) => {
              event.preventDefault();
              goPreviousPage();
            }}
          >
            {$I("village.btn.previous")}
          </a>
        </div>
      )}
    </WPanel>
  );
};

export default WVillageCensusPanel;
