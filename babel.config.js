module.exports = {
  // The whole codebase is classic global scripts (dojo.declare; game.js,
  // core.js, js/*.js execute as plain scripts and MUST stay non-strict).
  // ES modules live in src/ — treat those (incl. .ts) as modules;
  // everything else stays a script so babel does not inject 'use strict'
  // and break dojo's .apply()-based inheritance.
  sourceType: "script",
  overrides: [
    {
      test: ["src/*.js", "src/*.ts", "src/components/*.tsx"],
      sourceType: "module",
      presets: [
        [
          "@babel/preset-env",
          {
            targets: { node: "current" },
            modules: "commonjs",
          },
        ],
        "@babel/preset-typescript",
        ["@babel/preset-react", { runtime: "classic" }],
      ],
    },
  ],
};
