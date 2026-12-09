/**
 * Just a simple timer, js timer sucks
 */
export class Timer {
  handlers: TimerEvent[] = [];
  scheduledHandlers: (() => void)[] = [];
  ticksTotal = 0;
  /** epoch ms captured by beforeUpdate */
  timestampStart: number | null = null;
  /** running sum of every tick's duration, in ms */
  totalUpdateTime: number | null = null;
  currentTime = 0;
  averageTime = 0;

  /**
   * Register a handler to be fired every `frequency` ticks.
   * @param frequency - in ticks
   */
  addEvent(handler: () => void, frequency: number): void {
    this.handlers.push({
      handler,
      frequency,
      phase: 0,
    });
  }

  update(): void {
    for (let i = 0; i < this.handlers.length; i++) {
      const h = this.handlers[i];
      h.phase--;
      if (h.phase <= 0) {
        h.phase = h.frequency;
        h.handler();
      }
    }
  }

  /**
   * Run `handler` once, at the top of the next tick. Used to keep save/load/reset
   * from landing in the middle of an update cycle.
   */
  scheduleEvent(handler: () => void): void {
    this.scheduledHandlers.push(handler);
  }

  updateScheduledEvents(): void {
    for (const i in this.scheduledHandlers) {
      this.scheduledHandlers[i]();
    }
    this.scheduledHandlers = [];
  }

  beforeUpdate(): void {
    this.timestampStart = new Date().getTime();
  }

  afterUpdate(): void {
    this.ticksTotal++;

    const timestampEnd = new Date().getTime();
    const tsDiff = timestampEnd - (this.timestampStart as number);
    (this.totalUpdateTime as number) += tsDiff;

    this.currentTime = tsDiff;
    this.averageTime = Math.round(
      (this.totalUpdateTime as number) / this.ticksTotal,
    );
  }
}

registerClass("classes.game.Timer", Timer);
