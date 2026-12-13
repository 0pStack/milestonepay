import eslint from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["artifacts", "cache", "types", "coverage"]),
  eslint.configs.recommended,
  tseslint.configs.recommended,
);
