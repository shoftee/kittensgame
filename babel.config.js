module.exports = {
  overrides: [
    {
      test: ["test/**/*.test.js", "test/helpers/*.js"],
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
