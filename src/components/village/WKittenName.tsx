import clsx from "clsx";
import * as React from "react";

function furClasses(
  colorIndex: number | undefined,
  varietyIndex: number | undefined,
): string {
  const Kitten = com.nuclearunicorn.game.village.Kitten;
  const color =
    colorIndex && Kitten.colors[colorIndex + 1]
      ? Kitten.colors[colorIndex + 1].color
      : "none";
  const variety =
    varietyIndex && Kitten.varieties[varietyIndex + 1]
      ? Kitten.varieties[varietyIndex + 1].style
      : "none";
  return clsx("name", `color-${color}`, `variety-${variety}`);
}

function shadeKitten(kitten: GamePop) {
  if (!kitten.randTimer) {
    const colorAndVariety = game.createRandomVarietyAndColor(
      game.rand(76),
      game.rand(76),
    );
    kitten.fakeColor = colorAndVariety[0];
    kitten.fakeVariety = colorAndVariety[1];
    kitten.fakeName =
      game.createRandomName() +
      game.createRandomName(1, "    -/_") +
      game.createRandomName();
    kitten.randTimer = 10 + game.rand(41);
  } else {
    kitten.randTimer += -1;
  }
}

const WKittenName: React.FC<{ kitten: GamePop }> = ({ kitten }) => {
  const shaded =
    game.religion.getPact("fractured").val &&
    game.getFeatureFlag("MAUSOLEUM_PACTS");

  if (shaded) {
    shadeKitten(kitten);
    return (
      <span className={furClasses(kitten.fakeColor, kitten.fakeVariety)}>
        {kitten.fakeName}
      </span>
    );
  }

  return (
    <span className={furClasses(kitten.color, kitten.variety)}>
      {kitten.name} {kitten.surname}
    </span>
  );
};

export default WKittenName;
