import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './test/browser',
	use: { trace: 'retain-on-failure', baseURL: 'http://127.0.0.1:4176' },
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
		{ name: 'webkit', use: { ...devices['Desktop Safari'] } },
	],
	webServer: {
		command: 'node scripts/serve.js',
		url: 'http://127.0.0.1:4176/demo/',
		reuseExistingServer: false,
	},
});
