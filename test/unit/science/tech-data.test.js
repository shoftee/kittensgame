import TechData from "@/src/data/tech-data";

describe("TechData", () => {
  describe("getLabel", () => {
    it("returns the label of a tech", () => {
      expect(TechData.getLabel("calendar")).toBe("$science.calendar.label$");
    });

    it("returns undefined for an unknown tech", () => {
      expect(TechData.getLabel("nonexistent")).toBeUndefined();
    });
  });

  describe("getDescription", () => {
    it("returns the description of a tech", () => {
      expect(TechData.getDescription("agriculture")).toBe(
        "$science.agriculture.desc$",
      );
    });

    it("returns undefined for an unknown tech", () => {
      expect(TechData.getDescription("nonexistent")).toBeUndefined();
    });
  });

  describe("getEffectDesc", () => {
    it("returns the effect description of a tech", () => {
      expect(TechData.getEffectDesc("mining")).toBe(
        "$science.mining.effectDesc$",
      );
    });

    it("returns undefined for an unknown tech", () => {
      expect(TechData.getEffectDesc("nonexistent")).toBeUndefined();
    });
  });

  describe("getFlavor", () => {
    it("returns the flavor of a tech that has one", () => {
      expect(TechData.getFlavor("calendar")).toBe("$science.calendar.flavor$");
    });

    it("returns undefined for a tech without flavor", () => {
      expect(TechData.getFlavor("metaphysics")).toBeUndefined();
    });

    it("returns undefined for an unknown tech", () => {
      expect(TechData.getFlavor("nonexistent")).toBeUndefined();
    });
  });
});
