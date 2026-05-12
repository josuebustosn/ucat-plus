import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    // Los tests e2e de Playwright viven en /e2e y se corren con `npm run test:e2e`,
    // no con Vitest (si no, Vitest intentaría ejecutarlos por el patrón *.spec.ts).
    exclude: ["e2e/**", "node_modules/**", ".next/**", "playwright-report/**", "test-results/**"],
  },
});
