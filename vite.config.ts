import { defineConfig, splitVendorChunkPlugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { visualizer } from "rollup-plugin-visualizer";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import tsconfigPaths from "vite-tsconfig-paths";
import svgr from "vite-plugin-svgr";

const VISUALIZER = process.env.VISUALIZER;

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        namedExport: "ReactComponent",
        exportType: "named",
      },
    }),
    tsconfigPaths(),
    nodePolyfills(),
    splitVendorChunkPlugin(),
    // @ts-ignore
    VISUALIZER &&
      visualizer({
        open: true,
        gzipSize: true,
        filename: "chunks-report.html",
      }),
  ],
  server: {
    port: Number(process.env.PORT) || 3011,
    hmr: true,
    host: "0.0.0.0",
    strictPort: true,
    open: true,
  },
  build: {
    rollupOptions: {
      external: ["prismjs/prism.js", "chart.js", ""],
    },
    cssMinify: true,
    cssCodeSplit: true,
  },
  mode: "production",
  resolve: {
    // Required for CSS import from node_modules
    alias: {
      "~bootstrap": path.resolve(__dirname, "node_modules/bootstrap"),
      "~socicon": path.resolve(__dirname, "node_modules/socicon"),
      "~@fortawesome": path.resolve(__dirname, "node_modules/@fortawesome"),
      "~line-awesome": path.resolve(__dirname, "node_modules/line-awesome"),
      "~bootstrap-icons": path.resolve(
        __dirname,
        "node_modules/bootstrap-icons",
      ),
      "~animate.css": path.resolve(__dirname, "node_modules/animate.css"),
      "~nouislider": path.resolve(__dirname, "node_modules/nouislider"),
      "~flatpickr": path.resolve(__dirname, "node_modules/flatpickr"),
    },
  },
  define: {},
  envPrefix: "REACT_APP",
  appType: "spa",
});
