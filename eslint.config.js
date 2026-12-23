import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import prettierRecommended from "eslint-plugin-prettier/recommended";

export default [
  { ignores: ["dist", ".vite"] },
  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat["jsx-runtime"],
  reactHooks.configs.flat.recommended,
  prettierRecommended,
  {
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
    },
    settings: { react: { version: "19.3" } },
    plugins: { "react-refresh": reactRefresh },
    rules: {
      "react/prop-types": 0,
      // R3F code mutates three.js objects and reads refs inside leva and gsap
      // callbacks by design; the app doesn't run the React Compiler.
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "react/no-unknown-property": [
        1,
        {
          // r3f tags/attributes are ignored
          ignore: [
            "position",
            "rotation",
            "geometry",
            "material",
            "dispose",
            "intensity",
            "args",
            "attach",
            "object",
            "skeleton",
            "map",
            "receiveShadow",
            "castShadow",
            "transparent",
            "position-x",
            "position-y",
            "position-z",
            "visible",
            "distance",
            "decay",
            "angle",
            "penumbra",
            "color",
            "shadow-mapSize-width",
            "shadow-mapSize-height",
            "target-position",
            "toneMapped",
            "wireframe",
            "onPointerMissed",
          ],
        },
      ],
    },
  },
  {
    files: ["vite.config.js", "eslint.config.js", "tools/**/*.mjs"],
    languageOptions: { globals: { ...globals.node } },
  },
];
