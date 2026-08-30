/*
 * Calendar rollover tests against the real game harness.
 *
 * A fresh reset game starts at year 0, season 0, day 0. Tick the real
 * calendar through the sim and verify that day/season/year roll over at
 * the expected tick counts and that onNewDay/onNewSeason/onNewYear fire
 * at the right boundaries. day is an integer at rollover; mid-day it is a
 * fraction of a day, so we compare day values only at the rollover points
 * the events mark.
 */

var sim = require("./helpers/sim");

let game;

beforeEach(() => {
    game = sim.makeGame();
});

afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
});

function cal() {
    return game.calendar;
}

test("calendar starts at the beginning: year 0, season 0, day 0", () => {
    expect(cal().year).toBe(0);
    expect(cal().season).toBe(0);
    expect(cal().day).toBe(0);
});

test("a day rolls over every ticksPerDay ticks and fires onNewDay", () => {
    const ticks = cal().ticksPerDay;
    let fired = 0;
    cal().onNewDay = () => { fired++; };

    // tick < ticksPerDay times: still day 0 (day is the current integer day)
    for (let i = 0; i < ticks; i++) {
        cal().tick();
    }
    expect(cal().day).toBe(1);
    expect(fired).toBe(1);
});

test("a season contains daysPerSeason days and fires onNewSeason at the boundary", () => {
    const ticksPerSeason = cal().ticksPerDay * cal().daysPerSeason;
    let seasonFired = 0;
    cal().onNewSeason = () => { seasonFired++; };

    for (let i = 0; i < ticksPerSeason; i++) {
        cal().tick();
    }

    expect(seasonFired).toBe(1);
    expect(cal().season).toBe(1);
    expect(cal().day).toBe(0); // rollover resets day to 0
});

test("a year contains daysPerSeason * seasonsPerYear days and fires onNewYear", () => {
    const ticksPerYear = cal().ticksPerDay * cal().daysPerSeason * cal().seasonsPerYear;
    let yearFired = 0;
    cal().onNewYear = () => { yearFired++; };

    for (let i = 0; i < ticksPerYear; i++) {
        cal().tick();
    }

    expect(yearFired).toBe(1);
    expect(cal().year).toBe(1);
    expect(cal().season).toBe(0);
    expect(cal().day).toBe(0);
});

test("the calendar date stays consistent with its own constants across a year", () => {
    // Reference accumulator mirroring the calendar's integer date.
    // Events fire at rollover, so we sync the reference against the events
    // the same way the old browser test did.
    let year = 0, season = 0, day = 0;
    cal().onNewDay = () => { day++; };
    cal().onNewSeason = () => { day = 0; season++; };
    cal().onNewYear = () => { season = 0; year++; };

    const ticksPerYear = cal().ticksPerDay * cal().daysPerSeason * cal().seasonsPerYear;
    for (let i = 0; i < ticksPerYear; i++) {
        cal().tick();
        // after each event the reference matches the calendar's integer fields
        expect(cal().year).toBe(year);
        expect(cal().season).toBe(season);

        // compare against the intended display day (Math.floor of the
        // fractional running counter), which the event callbacks track
        expect(Math.floor(cal().day)).toBe(day);
    }
});