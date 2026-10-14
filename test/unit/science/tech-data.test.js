import TechData from "@/src/data/tech-data";

describe("TechData", () => {
  describe("getLabel", () => {
    it("returns the label of a tech", () => {
      expect(TechData.getLabel("calendar")).toBe("$science.calendar.label$");
    });
  });

  describe("getDescription", () => {
    it("returns the description of a tech", () => {
      expect(TechData.getDescription("agriculture")).toBe(
        "$science.agriculture.desc$",
      );
    });
  });

  describe("getEffectDesc", () => {
    it("returns the effect description of a tech", () => {
      expect(TechData.getEffectDesc("mining")).toBe(
        "$science.mining.effectDesc$",
      );
    });
  });

  describe("getFlavor", () => {
    it("returns the flavor of a tech that has one", () => {
      expect(TechData.getFlavor("calendar")).toBe("$science.calendar.flavor$");
    });

    it("returns undefined for a tech without flavor", () => {
      expect(TechData.getFlavor("metaphysics")).toBeUndefined();
    });
  });

  describe("getPrices", () => {
    it("returns the price table of a tech", () => {
      expect(TechData.getPrices("calendar")).toEqual([
        { name: "science", val: 30 },
      ]);
    });

    it("returns every price entry of a multi-resource tech", () => {
      expect(TechData.getPrices("theology")).toEqual([
        { name: "science", val: 20000 },
        { name: "manuscript", val: 35 },
      ]);
    });
  });
});
