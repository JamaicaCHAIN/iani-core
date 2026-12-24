import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  // Real blocks take real time: about 10 seconds each on the lab network.
  timeout: 20 * 60_000,
  expect: { timeout: 3 * 60_000 },
  outputDir: '../target/wallet-e2e',
  reporter: 'list',
});
