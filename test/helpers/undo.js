// Shared undo-event capture helper for button tests. Many button controllers
// register undo events via game.registerUndoChange(); the fake game returns a
// fresh { addEvent: jest.fn() } each call, so tests that need to inspect the
// registered events replace it with one that records every addEvent
// invocation. This consolidates that capture and the (key, label) scan.

/**
 * Patch game.registerUndoChange so every previously-registered undo event is
 * recorded, and return the accumulated list. Each entry is the addEvent args
 * array ([id, model, label, ...]).
 */
export function captureUndoEvents(game) {
  const undoEvents = [];
  game.registerUndoChange.mockImplementation(() => ({
    addEvent: jest.fn((...args) => undoEvents.push(args)),
  }));
  return undoEvents;
}

/**
 * True if any recorded undo event's label contains `substr`.
 */
export function undoHasLabel(undoEvents, substr) {
  return undoEvents.some(([, , label]) => label.includes(substr));
}

/**
 * True if any recorded undo event's label is exactly `label`.
 */
export function undoHasExactLabel(undoEvents, label) {
  return undoEvents.some(([, , l]) => l === label);
}
