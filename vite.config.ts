import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    target: "es2022",
    cssMinify: "lightningcss",
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/react")) return "vendor-react";
          if (id.includes("node_modules/sugar-high")) return "vendor-highlight";
        },
      },
    },
  },
  lint: {
    ignorePatterns: ["node_modules/**", "dist/**", "public/**", "scripts/**"],
  },
  fmt: {
    ignorePatterns: ["README.md", "node_modules/**", "dist/**", "public/**"],
  },
});
