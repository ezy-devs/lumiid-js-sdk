import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  dts: false,           // turn off tsup's dts generation
  splitting: false,
  sourcemap: true,
  clean: true,
});