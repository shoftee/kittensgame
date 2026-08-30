/*
 * Unit tests for KittenSim (js/village.js, classes.village.KittenSim),
 * driven directly with a fake game object - no GamePage boot, no field
 * economics, no ticking the whole simulation. The fake game provides the
 * small surface KittenSim.update/addKitten/killKittens actually touch
 * (ticks, workshop.get, getEffect, stats, village traits) so the birth and
 * kill math is what's under test.
 */

function fakeGame() {
    const village = {
        traits: [],
        leader: null,
        unassignJob: function () {},
        updateResourceProduction: function () {},
        updateTraits: function () {}
    };
    return {
        ticks: 0,
        village: village,
        villageTab: { updateTab: function () {}, requestCensusRefresh: function () {} },
        workshopTab: { updateTab: function () {} },
        msg: function () {},
        kongregate: false,
        calendar: { day: 0 },
        challenges: { isActive: function () { return false; } },
        getLimitedDR: function () { return 0; },
        workshop: {
            get: function () { return { researched: false }; }
        },
        getEffect: function () { return 0; },
        updateResources: function () {},
        stats: {
            getStat: function () { return { val: 0 }; }
        }
    };
}

function makeSim(maxKittens) {
    const s = new classes.village.KittenSim(fakeGame());
    s.maxKittens = maxKittens;
    s.nextKittenProgress = 0;
    return s;
}

// update accumulates times * kittensPerTick into nextKittenProgress, then
// spawns floor(nextKittenProgress) kittens (capped at maxKittens), leaving
// the remainder. times > 1 takes the fastforward path that ignores the
// per-tick frequency gate.

function kitten(s) {
    return s.getKittens();
}

describe("KittenSim birth", () => {
    it("starts with no kittens", () => {
        const s = makeSim(5);
        expect(kitten(s)).toBe(0);
    });

    it("spawns a kitten when accumulated progress crosses 1", () => {
        const s = makeSim(5);
        // 0.5 * 2 = 1.0 progress -> one kitten
        s.update(0.5, 2);
        expect(kitten(s)).toBe(1);
        expect(s.nextKittenProgress).toBe(0);
    });

    it("keeps leftover progress for the next kitten", () => {
        const s = makeSim(5);
        // 0.75 * 2 = 1.5 -> one kitten, 0.5 leftover
        s.update(0.75, 2);
        expect(kitten(s)).toBe(1);
        expect(s.nextKittenProgress).toBeCloseTo(0.5, 10);
    });

    it("spawns multiple kittens with enough progress", () => {
        const s = makeSim(5);
        // 1.5 * 2 = 3.0 -> three kittens
        s.update(1.5, 2);
        expect(kitten(s)).toBe(3);
        expect(s.nextKittenProgress).toBe(0);
    });

    it("respects maxKittens and stops accumulating at the cap", () => {
        const s = makeSim(1);
        // 5.0 * 2 = 10.0 but only 1 slot -> one kitten, progress zeroed
        s.update(5, 2);
        expect(kitten(s)).toBe(1);
        expect(s.nextKittenProgress).toBe(0);
    });
});

describe("KittenSim kill", () => {
    it("kills the requested number", () => {
        const s = makeSim(10);
        s.update(5, 2); // 10.0 -> 10 kittens
        expect(kitten(s)).toBe(10);
        s.killKittens(2);
        expect(kitten(s)).toBe(8);
    });

    it("clamps the kill amount to the number of kittens", () => {
        const s = makeSim(2);
        s.update(5, 2); // capped at 2
        expect(kitten(s)).toBe(2);
        s.killKittens(5);
        expect(kitten(s)).toBe(0);
    });
});