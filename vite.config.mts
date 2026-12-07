import { defineConfig } from "vite";

export default defineConfig({
  server: {
    // e2e relies on exactly this port; a stray server on 5173 must fail the
    // run loudly instead of silently falling back to a new port.
    strictPort: true,
  },
  esbuild: {
    // Transform JSX in src/**/*.{ts,tsx}. Automatic runtime (react-jsx) means
    // components don't need `import React`; matches tsconfig jsx: react-jsx.
    jsx: "automatic",
  },
});
