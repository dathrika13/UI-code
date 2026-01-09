import type { CapacitorConfig } from "@capacitor/cli";

let server: CapacitorConfig["server"] = {};
if (process.env.NODE_ENV === "production") {
  server = {
    androidScheme: "https",
    allowNavigation: ["test.redwoods.life"],
  };
} else {
  server = {
    url: "http://localhost:3012",
    cleartext: true,
  };
}

const config: CapacitorConfig = {
  appId: "ai.redwoods",
  appName: "Sustain+",
  webDir: "dist",
  server: {
    url: "https://test.redwoods.life",
    cleartext: false,
    //   androidScheme: "https",
    //   allowNavigation: ["test.redwoods.life"],
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
    CapacitorCookies: {
      enabled: true,
    },
  },
};

export default config;
