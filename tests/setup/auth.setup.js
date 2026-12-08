const path = require('node:path');
const { test: setup } = require('../fixtures/login.fixture');

const authFile = path.resolve(__dirname, '../../playwright/.auth/user.json');

setup('save authenticated browser state', async ({ page, loginPage }) => {
  const email = process.env.SAAYAM_EMAIL;
  const password = process.env.SAAYAM_PASSWORD;

  setup.skip(!email || !password, 'Set SAAYAM_EMAIL and SAAYAM_PASSWORD to generate auth state');

  await loginPage.goto();
  await loginPage.login(email, password);
  await page.waitForURL((url) => url.pathname === '/dashboard', { timeout: 45000 });

  await page.context().storageState({ path: authFile });
});
