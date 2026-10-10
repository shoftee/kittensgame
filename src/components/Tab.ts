interface TabOptions {
  name: string;
  id: string;
}

export class Tab {
  game: GamePage;

  tabId: string | null = null;
  tabName: string | null = null;
  domNode: HTMLElement | null = null;
  visible = true;

  constructor(opts: TabOptions, game: GamePage) {
    this.tabName = opts.name;
    this.tabId = opts.id;

    this.game = game;
  }

  render(_tabContainer: HTMLElement): void {}

  update(): void {}

  updateTab(): void {}
}

registerClass("com.nuclearunicorn.game.ui.tab", Tab);
