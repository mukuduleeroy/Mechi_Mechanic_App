import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://localhost:3100", channel: "chrome" },
  webServer: {
    command: "npm run dev -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-mechi-dev",
      NEXT_PUBLIC_FIREBASE_API_KEY: "demo-key",
      NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL: "http://localhost:9099",
      NEXT_PUBLIC_MECHI_API_URL: "http://localhost:3101/api/v1",
    },
  },
});
