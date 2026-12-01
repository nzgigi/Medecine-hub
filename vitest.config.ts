import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // Même raccourci "@/..." que dans tsconfig.json.
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    // Le bot Discord (bot/) a ses propres tests, lancés avec le lanceur natif de Node.
    exclude: [...configDefaults.exclude, "bot/**"],
  },
});
