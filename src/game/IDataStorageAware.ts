export class IDataStorageAware {
  // `save`/`load` are the mixin contract, provided by the implementing class
  // (see Telemetry) and always overridden there, so these stubs are never
  // reached in the real call path.
  save(_data: SaveData): void {}
  load(_data: SaveData): void {}

  constructor() {
    subscribe("server/save", (data) => this.save(data as SaveData));
    subscribe("server/load", (data) => this.load(data as SaveData));
  }
}
