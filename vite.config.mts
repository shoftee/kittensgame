import { defineConfig } from "vite";

export default defineConfig({
  optimizeDeps: {
    include: ["react", "react-dom", "react-dom/client", "clsx"],
  },
  server: {
    // e2e relies on exactly this port; a stray server on 5173 must fail the
    // run loudly instead of silently falling back to a new port.
    strictPort: true,
    // boot-loading.spec.js boots the page as kittensgame.local (mapped back
    // to the loopback) to exercise the non-localhost boot path.
    allowedHosts: ["kittensgame.local"],
  },
  esbuild: {
    // Transform JSX in src/**/*.{ts,tsx}. Automatic runtime (react-jsx) means
    // components don't need `import React`; this must override tsconfig's
    // "jsx": "preserve", or esbuild serves raw JSX and Vite 500s on the module.
    jsx: "automatic",
  },
});
