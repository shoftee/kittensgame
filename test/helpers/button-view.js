// Shared harness for unit-testing ButtonModern-derived view classes.
//
// Building a view for real means: construct it with a controller + options,
// render() it into a jsdom container, call renderLinks(), then update() (the
// first update() creates renderLinks-managed links and applies model state).
// This helper encapsulates that sequence plus the fetchModel memoization the
// tests need: Button.update() re-fetches the model through the controller on
// every call, so without memoization any test mutation of the model object
// would be silently discarded.
import { installDojoStubs } from "./dojo";
import { createFakeGame } from "./fake-game";

// The stub set every ButtonModern render pass touches. installDojoStubs
// collapses duplicates, so extra names are harmless.
const DEFAULT_STUBS = [
  "create",
  "classes",
  "style",
  "connect",
  "partial",
  "destroy",
  "place",
];

/**
 * Builds a real rendered view against a fake game.
 *
 * @param {Function} ViewClass       The ButtonModern subclass under test.
 * @param {Function} ControllerClass The controller class feeding the view.
 * @param {Object}   options         Options passed to the controller's
 *                                   fetchModel (and to the view's constructor).
 * @param {Object}   opts
 * @param {Function} opts.beforeFetch  (controller, game) => void — tweak game
 *                                   state before the model is built.
 * @param {Function} opts.afterFetch   (model) => void — tweak the fetched
 *                                   model (e.g. link visibility) before the
 *                                   view renders it.
 * @param {string[]} opts.stubs        Extra dojo stub names for installDojoStubs.
 * @param {number}   opts.updates      How many times to call update() after
 *                                   renderLinks (default 1; some views need a
 *                                   second pass before styling applies).
 * @returns {{ game, button, model, container, controller }}
 */
export function renderButtonView(
  ViewClass,
  ControllerClass,
  options,
  opts = {},
) {
  const game = createFakeGame();
  const controller = new ControllerClass(game);
  if (opts.beforeFetch) {
    opts.beforeFetch(controller, game);
  }

  let memoized;
  const realFetchModel = controller.fetchModel.bind(controller);
  controller.fetchModel = (fetchOpts) => {
    if (!memoized) {
      memoized = realFetchModel(fetchOpts ?? options);
    }
    return memoized;
  };
  const model = controller.fetchModel(options);
  if (opts.afterFetch) {
    opts.afterFetch(model);
  }

  const button = new ViewClass(
    {
      name: "test button",
      description: "test description",
      prices: [],
      ...options,
      controller,
    },
    game,
  );
  const container = document.createElement("div");
  button.render(container);
  // renderLinks is a ButtonModern-and-below concept; the base Button's
  // render chain never calls it.
  button.renderLinks?.();
  for (let i = 0; i < (opts.updates ?? 1); i++) {
    button.update();
  }
  return { game, button, model, container, controller };
}

/**
 * Installs the standard dojo stub set for view tests. Returns the restore
 * function to call in afterEach.
 *
 * @param {string[]} extraStubNames Additional stub names beyond the defaults.
 */
export function installButtonViewStubs(extraStubNames = []) {
  return installDojoStubs(...DEFAULT_STUBS, ...extraStubNames);
}
