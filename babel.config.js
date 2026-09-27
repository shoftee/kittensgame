module.exports = {
  // The whole codebase is classic global scripts (dojo.declare; game.js,
  // core.js, js/*.js execute as plain scripts and MUST stay non-strict).
  // ES modules live in src/ — treat those (incl. .ts) as modules;
  // everything else stays a script so babel does not inject 'use strict'
  // and break dojo's .apply()-based inheritance.
  sourceType: "script",
  overrides: [
    {
      // Tests are authored as ES modules (import/export); game code stays
      // script. helpers/ is included because it uses imports too.
      test: ["test/**/*.test.js", "test/helpers/*.js"],
      sourceType: "module",
      presets: [
        [
          "@babel/preset-env",
          {
            targets: { node: "current" },
            modules: "commonjs",
          },
        ],
      ],
    },
    {
      test: ["src/*.js", "src/*.ts", "src/**/*.ts", "src/**/*.tsx"],
      sourceType: "module",
      presets: [
        [
          "@babel/preset-env",
          {
            targets: { node: "current" },
            modules: "commonjs",
          },
        ],
        ["@babel/preset-typescript", { allowDeclareFields: true }],
        ["@babel/preset-react", { runtime: "classic" }],
      ],
    },
  ],
};
