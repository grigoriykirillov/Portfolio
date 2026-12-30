import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "../tests/e2e",
  reporter: "list",
  webServer: {
    cwd: "..",
    stdout: "pipe",
    command: "npm run dev -- --host 127.0.0.1 --port 4174 --strictPort",
    url: "http://127.0.0.1:4174",
  },
  use: { baseURL: "http://127.0.0.1:4174" },
});
