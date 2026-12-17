import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // plugin-react 6 no longer runs Babel, so the styled-components plugin
    // (readable class names) runs through rolldown's Babel plugin instead.
    babel({
      plugins: [
        [
          "babel-plugin-styled-components",
          { displayName: true, fileName: false },
        ],
      ],
    }),
  ],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{js,jsx}", "tools/**/*.test.mjs"],
  },
  server: {
    watch: {
      usePolling: true,
    },
  },
});
