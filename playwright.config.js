const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
 testDir: './tests', fullyParallel: true, workers: 1, timeout: 45000,
 reporter: [['list'], ['html', {open:'never'}]],
 use: {
  baseURL:'http://127.0.0.1:5173', trace:'retain-on-failure', screenshot:'only-on-failure',
  // These journeys represent visitors who have already passed the language picker.
  storageState: {cookies: [], origins: [{origin: 'http://127.0.0.1:5173', localStorage: [{name: 'vomeda-language', value: 'lt'}]}]},
 },
 webServer: {command:'npm start', url:'http://127.0.0.1:5173', reuseExistingServer:!process.env.CI},
 projects: [
  {name:'chromium',use:{...devices['Desktop Chrome']}},
  {name:'firefox',use:{...devices['Desktop Firefox']}},
  {name:'webkit',use:{...devices['Desktop Safari']}}
 ]
});
