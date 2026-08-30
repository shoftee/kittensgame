/**
 * Math module for random-distribution helpers.
 *
 * Loaded as an ES module (dual-mode). The functions are plain named exports;
 * a legacy global shim reinstates `com.nuclearunicorn.game.Math` as a
 * constructor whose prototype carries the same functions, so the `game.math.*`
 * call sites and the `new com.nuclearunicorn.game.Math()` sites keep working
 * untouched. Stateless and dependency-free.
 */

type BaseDistribution = () => number;

export function uniformRandomInteger(min: number, max: number): number {
  min = Math.round(min);
  max = Math.round(max);
  return min + Math.floor(Math.random() * (max - min));
}

export function standardGaussianRandom(): number {
  // Box-Muller transform method
  let u = 0;
  let v = 0;
  while (u === 0) {
    u = Math.random();
  } // Converting [0,1) to (0,1)
  while (v === 0) {
    v = Math.random();
  }

  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// Irwin-Hall distribution is the sum of a number of independent random uniformly distributed variables in [0,1]
export function irwinHallRandom(trials: number): number {
  return loopOrGaussianApproximation(
    trials,
    false,
    1 / 2,
    1 / 12,
    0,
    1,
    Math.random,
  );
}

export function binominalRandomInteger(
  trials: number,
  successProbability: number,
): number {
  return successProbability <= 0
    ? 0
    : successProbability >= 1
      ? trials
      : loopOrGaussianApproximation(
          trials,
          true,
          successProbability,
          successProbability * (1 - successProbability),
          0,
          1,
          function () {
            return Math.random() < successProbability ? 1 : 0;
          },
        );
}

// Parameters mean, variance, lowerBound and upperBound are the characteristics of the base distribution, not of the global sum
export function loopOrGaussianApproximation(
  trials: number,
  isDiscrete: boolean,
  mean: number,
  variance: number,
  lowerBound: number,
  upperBound: number,
  baseDistribution: BaseDistribution,
): number {
  const globalMean = trials * mean;
  const globalStandardDeviation = Math.sqrt(trials * variance);
  const globalLowerBound = trials * lowerBound;
  const globalUpperBound = trials * upperBound;

  // If the Gaussian approximation cannot be good enough, just use good ol' loop
  if (
    trials < 100 ||
    globalMean - 5 * globalStandardDeviation < globalLowerBound ||
    globalMean + 5 * globalStandardDeviation > globalUpperBound
  ) {
    let result = 0;
    for (let i = trials; i > 0; --i) {
      result += baseDistribution();
    }
    return result;
  }

  // If the Gaussian approximation gives a result outside the bounds, just retry
  /* eslint-disable no-constant-condition */
  while (true) {
    const raw = globalStandardDeviation * standardGaussianRandom() + globalMean;
    const result = isDiscrete ? Math.round(raw) : raw;
    if (globalLowerBound <= result && result <= globalUpperBound) {
      return result;
    }
  }
}

export function log1p(p: number): number {
  if (Math.abs(p) > 0.25) {
    return Math.log(1 + p);
  }

  let power = p;
  const minusP = -p;
  const coefficients: number[] = [0, power];
  const n = 1 + Math.ceil((-52 * Math.LN2) / Math.log(Math.abs(p)));
  for (let i = 2; i <= n; ++i) {
    power *= minusP;
    coefficients[i] = power / i;
  }

  let result = coefficients[n];
  for (let i = n - 1; i >= 1; --i) {
    result += coefficients[i];
  }
  return result;
}

// The geometric distribution counts how many attempts are needed until an
// event of probability p occurs.
export function geometricRandom(p: number): number {
  // normalize p to the range (0,1)
  if (p >= 1) {
    return 1;
  }
  if (p <= 0) {
    // event is impossible, so an "infinite number" of tries is needed.
    // returning infinity here instead of throwing an error makes code like
    // "N = Math.max(N - geometricRandom(p), 0)" work correctly automatically
    return Infinity;
  }
  let u = 0;
  while (u === 0) {
    u = Math.random();
  } // Converting [0,1) to (0,1)
  return Math.ceil(Math.log(u) / log1p(-p));
}

// ---- legacy global shim (dual-mode) ----
// The module runs in <head> before game.js, so the namespace may not exist yet.

interface GameMath {
  uniformRandomInteger: typeof uniformRandomInteger;
  standardGaussianRandom: typeof standardGaussianRandom;
  irwinHallRandom: typeof irwinHallRandom;
  binominalRandomInteger: typeof binominalRandomInteger;
  loopOrGaussianApproximation: typeof loopOrGaussianApproximation;
  log1p: typeof log1p;
  geometricRandom: typeof geometricRandom;
}

class GameMath {}

Object.assign(GameMath.prototype as GameMath, {
  uniformRandomInteger,
  standardGaussianRandom,
  irwinHallRandom,
  binominalRandomInteger,
  loopOrGaussianApproximation,
  log1p,
  geometricRandom,
});

declare global {
  interface Window {
    com: {
      nuclearunicorn: {
        game: Record<string, unknown> & {
          Math: GameMathConstructor;
        };
      };
    };
  }
}

type GameMathConstructor = { new (): GameMath } & GameMath;

// Build the namespace explicitly; it may or may not exist yet (runs in <head>).
const com = ((globalThis as unknown as Window).com ?? {}) as Window["com"];
com.nuclearunicorn ??= {} as Window["com"]["nuclearunicorn"];
const nuclearunicorn = com.nuclearunicorn;
nuclearunicorn.game ??= {} as Window["com"]["nuclearunicorn"]["game"];
nuclearunicorn.game.Math = GameMath as GameMathConstructor;
