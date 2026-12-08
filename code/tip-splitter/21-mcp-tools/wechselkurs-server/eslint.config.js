// ESLint-Konfiguration (flat config): empfohlene Regeln von ESLint
// und typescript-eslint.
import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default defineConfig(
  js.configs.recommended,
  tseslint.configs.recommended,
);
