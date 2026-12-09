// ESLint flat config (ESLint 10 + typescript-eslint). Replaces the classic
// .eslintrc.json + .eslintignore pair: global ignores, per-tree rule tiers
// (warn in classic game code, error in tests/e2e and TS/src), and TS parsing
// for src/.
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";

// The `@/` root alias (jest.config.json moduleNameMapper, tsconfig paths).
// eslint-plugin-import needs the same map or import/no-unresolved flags every
// aliased import as missing.
const importResolver = {
  "import/extensions": [".js", ".ts", ".tsx", ".jsx", ".jsx.js", ".json"],
  "import/resolver": {
    alias: {
      map: [["@", "./"]],
      extensions: [".js", ".ts", ".tsx", ".jsx", ".jsx.js", ".json"],
    },
  },
};

const testRules = {
  quotes: ["error", "double", { avoidEscape: true }],
  semi: "error",
  "keyword-spacing": "error",
  "no-mixed-spaces-and-tabs": "error",
  "no-unused-vars": [
    "error",
    {
      reportUsedIgnorePattern: true,
      argsIgnorePattern: "^_",
      varsIgnorePattern: "^_",
    },
  ],
  "no-prototype-builtins": "error",
  "space-infix-ops": "error",
  "no-redeclare": "off",
  "no-var": "error",
  "prefer-const": "error",
  curly: "error",
  "import/no-unresolved": "error",
  "import/no-duplicates": "error",
};

export default tseslint.config(
  {
    ignores: [
      "lib/**",
      "node_modules/**",
      "simulate-combat.js",
      ".agents/**",
      "tools/**",
      "types/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.js", "**/*.ts", "**/*.tsx"],
    plugins: { import: importPlugin },
    settings: importResolver,
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: "commonjs",
      globals: {
        ...globals.browser,
        ...globals.node,
        // jest
        jest: "readonly",
        expect: "readonly",
        describe: "readonly",
        it: "readonly",
        test: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",

        // vendored / game-platform globals
        React: "readonly",
        ReactDOM: "readonly",
        createRoot: "readonly",
        $: "readonly",
        jQuery: "readonly",

        LCstorage: "readonly",
        LZString: "readonly",

        $I: "writable",
        $r: "readonly",
        i18nLang: "writable",

        renderSync: "readonly",
        TooltipPosition: "readonly",
        ButtonModernHelper: "readonly",
        EmbassyButtonHelper: "readonly",
        BuildingData: "readonly",
        TechData: "readonly",
        PolicyData: "readonly",
        WorkshopData: "readonly",
        ReligionData: "readonly",
        SpaceData: "readonly",
        DiplomacyData: "readonly",
        AchievementData: "readonly",
        PrestigeData: "readonly",
        ChallengeData: "readonly",
        TimeData: "readonly",
        VillageData: "readonly",

        // Ported React components exposed on window by src/components/*
        WLeftPanel: "readonly",
        WMidPanel: "readonly",
        WToolbar: "readonly",
        WQueue: "readonly",
        WChiral: "readonly",
        WButton: "readonly",
        WTabBar: "readonly",
        WApp: "readonly",

        config: "readonly",
        newrelic: "readonly",

        com: "readonly",
        classes: "readonly",
        mixin: "readonly",
        registerClass: "readonly",

        mitt: "writable",
        subscribe: "writable",
        unsubscribe: "writable",
        publish: "writable",
      },
    },
    rules: {
      quotes: ["warn", "double", { avoidEscape: true }],
      semi: ["error", "always"],
      "keyword-spacing": "error",
      "no-mixed-spaces-and-tabs": ["warn", "smart-tabs"],
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-expressions": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          reportUsedIgnorePattern: true,
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "no-prototype-builtins": "warn",
      "space-infix-ops": "warn",
      "no-redeclare": "off",
      "no-var": "warn",
      "prefer-const": "warn",
      curly: "error",
      // Legacy trees keep require() (jest bootloader, UMD-ish modules) and
      // dojo-style `var self = this` aliasing; modernization not in scope here.
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/no-this-alias": "off",
      "no-useless-assignment": "off",
    },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      quotes: ["error", "double", { avoidEscape: true }],
      "no-mixed-spaces-and-tabs": ["error", "smart-tabs"],
      "@typescript-eslint/no-unused-expressions": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          reportUsedIgnorePattern: true,
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "no-prototype-builtins": "error",
      "space-infix-ops": "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  {
    // Node-flavored files: playwright config, jest bootloader, unit and e2e
    // specs. Stricter level mirrors the classic root rules.
    files: ["test/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
        registerClass: "readonly",
      },
    },
    rules: testRules,
  },
  {
    // E2E specs drive the booted game in the browser via page.evaluate;
    // `game` and `gamePage` are implicit globals created by assignment in
    // index.html's initGame(). Unit tests are deliberately excluded from this
    // block — their `game` is a local variable from sim.makeGame().
    files: ["test/e2e/**/*.js"],
    languageOptions: {
      globals: {
        game: "readonly",
        gamePage: "readonly",
      },
    },
    rules: {
      ...testRules,
      "import/no-unresolved": ["error", { ignore: ["^/src/"] }],
    },
  },
);
