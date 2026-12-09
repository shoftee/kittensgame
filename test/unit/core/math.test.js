/*
 * Statistical tests for the probability helpers in src/math.ts.
 *
 * Math.random is deliberately NOT mocked here: these functions exist to
 * produce draws from a known distribution, so the tests sample many real
 * returns and check the sample mean/variance/range against the expected
 * distribution with a tolerance. log1p is deterministic and is checked
 * directly against Math.log.
 */
import { GameMath } from "@/src/math";

const math = new GameMath();

// Sample statistics over N real draws.
function sampleMean(fn, n) {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += fn();
  }
  return sum / n;
}

// Variance of the sample mean under independent draws from a population
// with variance `populationVariance` (the standard error, squared).
function expectedMeanStandardError(populationVariance, n) {
  return Math.sqrt(populationVariance / n);
}

describe("uniformRandomInteger", () => {
  const N = 50000;

  test("returns only integers in [min, max)", () => {
    for (let i = 0; i < N; i++) {
      const v = math.uniformRandomInteger(0, 10);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(10);
    }
  });

  test("sample mean matches the uniform mean (min + (max-1))/2", () => {
    // uniform over 0..9 -> population mean 4.5, variance (10^2-1)/12
    const mean = sampleMean(() => math.uniformRandomInteger(0, 10), N);
    const expected = (0 + 9) / 2;
    // 5-sigma tolerance on the sample mean
    const tol = 5 * expectedMeanStandardError((10 * 10 - 1) / 12, N);
    expect(Math.abs(mean - expected)).toBeLessThan(tol);
  });
});

describe("standardGaussianRandom", () => {
  const N = 50000;

  test("sample mean is ~0 and sample variance ~1", () => {
    const draws = [];
    for (let i = 0; i < N; i++) {
      draws.push(math.standardGaussianRandom());
    }

    const mean = draws.reduce((a, b) => a + b, 0) / N;
    // population variance 1
    expect(Math.abs(mean)).toBeLessThan(5 / Math.sqrt(N));

    const variance = draws.reduce((a, x) => a + (x - mean) * (x - mean), 0) / N;
    // chi-square on variance: sd ~ 1, ~5 sigma
    expect(Math.abs(variance - 1)).toBeLessThan(0.1);
  });

  test("most draws fall within a few standard deviations of 0", () => {
    let within3 = 0;
    const N2 = 20000;
    for (let i = 0; i < N2; i++) {
      if (Math.abs(math.standardGaussianRandom()) <= 3) {
        within3++;
      }
    }
    // P(|Z|<=3) = 99.73% -> ~99%+ expected
    expect(within3 / N2).toBeGreaterThan(0.99);
  });
});

describe("irwinHallRandom", () => {
  const N = 20000;

  test("low trials sums iid uniforms: mean ~ trials/2", () => {
    const trials = 12;
    const mean = sampleMean(() => math.irwinHallRandom(trials), N);
    // sum of 12 uniforms: mean 6, variance 12/12 = 1
    const expected = trials / 2;
    const tol = 5 * expectedMeanStandardError(trials / 12, N);
    expect(Math.abs(mean - expected)).toBeLessThan(tol);
  });

  test("gaussian approximation path keeps the same mean", () => {
    const trials = 200;
    const mean = sampleMean(() => math.irwinHallRandom(trials), N);
    const expected = trials / 2;
    const tol = 5 * expectedMeanStandardError(trials / 12, N);
    expect(Math.abs(mean - expected)).toBeLessThan(tol);
  });
});

describe("binominalRandomInteger", () => {
  const N = 20000;

  test("low trials loop path: mean ~ trials*p", () => {
    const trials = 50;
    const p = 0.3;
    const mean = sampleMean(() => math.binominalRandomInteger(trials, p), N);
    const expected = trials * p;
    const tol = 5 * expectedMeanStandardError(trials * p * (1 - p), N);
    expect(Math.abs(mean - expected)).toBeLessThan(tol);
  });

  test("gaussian path (trials >= 100): mean ~ trials*p", () => {
    const trials = 200;
    const p = 0.25;
    const mean = sampleMean(() => math.binominalRandomInteger(trials, p), N);
    const expected = trials * p;
    const tol = 5 * expectedMeanStandardError(trials * p * (1 - p), N);
    expect(Math.abs(mean - expected)).toBeLessThan(tol);
  });

  test("returns integers in [0, trials]", () => {
    for (let i = 0; i < 5000; i++) {
      const v = math.binominalRandomInteger(50, 0.5);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(50);
    }
  });

  test("edge cases: p <= 0 -> 0, p >= 1 -> trials", () => {
    expect(math.binominalRandomInteger(10, 0)).toBe(0);
    expect(math.binominalRandomInteger(10, -0.5)).toBe(0);
    expect(math.binominalRandomInteger(10, 1)).toBe(10);
    expect(math.binominalRandomInteger(10, 1.5)).toBe(10);
  });
});

describe("log1p", () => {
  test("matches Math.log(1 + p) across the range", () => {
    const ps = [-0.99, -0.5, -0.25, -0.1, 0, 0.1, 0.25, 0.5, 2, 10];
    for (const p of ps) {
      expect(math.log1p(p)).toBeCloseTo(Math.log(1 + p), 12);
    }
  });

  test("handles p = -1 (log(0) -> -Infinity)", () => {
    expect(math.log1p(-1)).toBe(-Infinity);
  });
});

describe("geometricRandom", () => {
  test("mean of sampled draws is ~1/p for p in (0,1)", () => {
    // The geometric distribution counts attempts until success, so its mean
    // is 1/p. Sample many real draws and check the mean within tolerance.
    const [N, p] = [50000, 0.25];
    let sum = 0;
    for (let i = 0; i < N; i++) {
      sum += math.geometricRandom(p);
    }
    expect(sum / N).toBeCloseTo(1 / p, 0);
  });

  test("returns only positive integers", () => {
    for (let i = 0; i < 5000; i++) {
      const v = math.geometricRandom(0.5);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(1);
    }
  });

  test("edge cases: p <= 0 -> Infinity, p >= 1 -> 1", () => {
    expect(math.geometricRandom(0)).toBe(Infinity);
    expect(math.geometricRandom(-0.5)).toBe(Infinity);
    expect(math.geometricRandom(1)).toBe(1);
    expect(math.geometricRandom(1.5)).toBe(1);
  });

  test("small p has a large mean, large p a small one", () => {
    const N = 20000;
    let sumSmall = 0;
    let sumLarge = 0;
    for (let i = 0; i < N; i++) {
      sumSmall += math.geometricRandom(0.1);
      sumLarge += math.geometricRandom(0.9);
    }
    // mean for p=0.1 (~10) is well above mean for p=0.9 (~1.11)
    expect(sumSmall / N).toBeGreaterThan(sumLarge / N + 1);
  });
});
