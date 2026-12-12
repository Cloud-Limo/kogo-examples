import { defineConfig } from '@playwright/test'

// The browser tests, against the server and the pages: each is started
// here unless already running, as by ./run, on the database
// DATABASE_URL names. The setup makes the secretary they sign in as.
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/setup.ts',
  workers: 1,
  use: { baseURL: 'http://localhost:5639' },
  webServer: [
    { command: './dav', cwd: '..', port: 8639, reuseExistingServer: true },
    { command: 'npx vite --strictPort', port: 5639, reuseExistingServer: true },
  ],
})
