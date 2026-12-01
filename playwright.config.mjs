/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
  testDir: "./e2e",
  timeout: 60_000,
  retries: 0,
  workers: 4,
  use: {
    baseURL: "http://127.0.0.1:3998",
    trace: "off",
  },
  // Start server manually: `npm run build && npm run start -- -p 3998`
  // webServer omitted so CI/local reuses an already-running production server.
};

export default config;