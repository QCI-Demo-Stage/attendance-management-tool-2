import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react()],
    define: {
      // Used by `src/api/apiBaseUrl.ts` so Jest (CJS) and Vite share the same code path.
      __API_BASE_URL__: JSON.stringify(env.VITE_API_BASE_URL ?? ""),
    },
    server: {
      port: 5173,
      strictPort: true,
    },
  };
});
