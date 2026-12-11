import { defineConfig } from '@playwright/test'

// The browser tests, against the server and the pages already running
// (README.md, Run it). The setup makes the secretary they sign in as.
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/setup.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:5639' },
})
