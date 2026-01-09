import path from "path";
import postcssRTLCSS from "postcss-rtlcss";
import { defineConfig } from "vite";

const distPath = `${path.resolve(__dirname)}/src/_metronic/assets/rtl`;
const entries = { style: "./src/_metronic/assets/sass/style.scss" };

export default defineConfig({
  build: {
    cssCodeSplit: false,
    cssMinify: true,
    lib: {
      entry: entries,
      name: "[name].js",
      formats: ["cjs"],
    },
    emptyOutDir: true,
    outDir: distPath,
    copyPublicDir: false,
  },
  resolve: {
    extensions: [".scss"],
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
  css: {
    postcss: {
      plugins: [postcssRTLCSS()],
    },
  },
});
