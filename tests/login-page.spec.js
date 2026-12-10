const { test, expect } = require('./fixtures/login.fixture');

test.describe('Log In Page - Issue #54', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('TC-LI-001: Login page loads with required controls', async ({ page, loginPage }) => {
    await expect(page).toHaveURL(/\/login/);

    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.emailField).toBeVisible();
    await expect(loginPage.passwordField).toBeVisible();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.googleButton).toBeVisible();
    await expect(loginPage.facebookButton).toBeVisible();
    await expect(loginPage.linkedinButton).toBeVisible();

    await expect(loginPage.forgotPasswordButton).toBeVisible();
    await expect(loginPage.signUpButton).toBeVisible();
  });

  test('TC-LI-002: Blank email validation is displayed', async ({ loginPage }) => {
    await loginPage.passwordField.fill('TestPassword123!');
    await loginPage.loginButton.click();

    await expect(loginPage.emailError).toHaveText(/email address is required/i);
  });

  test('TC-LI-003: Blank password validation is displayed', async ({ loginPage }) => {
    await loginPage.emailField.fill('qa-test@example.com');
    await loginPage.loginButton.click();

    await expect(loginPage.passwordError).toHaveText(/password is required/i);
  });

  test('TC-LI-004: Password is masked by default', async ({ loginPage }) => {
    await expect(loginPage.passwordField).toHaveAttribute('type', 'password');
  });

  test('TC-LI-005: Password visibility toggle preserves entered value', async ({ loginPage }) => {
    await loginPage.passwordField.fill('TestPassword123!');

    // Password should be masked by default.
    await expect(loginPage.passwordField).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordField).toHaveValue('TestPassword123!');

    // Show password.
    await loginPage.passwordToggle.click();

    await expect(loginPage.passwordField).toHaveAttribute('type', 'text');
    await expect(loginPage.passwordField).toHaveValue('TestPassword123!');

    // Hide password again.
    await loginPage.passwordToggle.click();

    await expect(loginPage.passwordField).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordField).toHaveValue('TestPassword123!');
  });

  test('TC-LI-013: Password toggle announces its action and keeps keyboard focus', async ({
    page,
    loginPage,
  }) => {
    const toggle = loginPage.passwordToggle;
    const password = loginPage.passwordField;

    await page.evaluate(() => {
      document.documentElement.dataset.loginSubmitCount = '0';
      document.addEventListener('submit', (event) => {
        event.preventDefault();
        const root = document.documentElement;
        root.dataset.loginSubmitCount = String(Number(root.dataset.loginSubmitCount) + 1);
      }, true);
    });

    await password.fill('TestPassword123!');
    await password.focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();

    // Remove after the fix is deployed to QA.
    test.fail(true, 'https://github.com/saayam-for-all/webapp/issues/2066');

    await expect.soft(toggle).toHaveAccessibleName('Show password', { timeout: 1000 });
    await expect.soft(password).toHaveAttribute('type', 'password');

    await page.keyboard.press('Enter');
    await expect.soft(toggle).toBeFocused();
    await expect.soft(toggle).toHaveAccessibleName('Hide password', { timeout: 1000 });
    await expect.soft(password).toHaveAttribute('type', 'text');

    await page.keyboard.press('Space');
    await expect.soft(toggle).toBeFocused();
    await expect.soft(toggle).toHaveAccessibleName('Show password', { timeout: 1000 });
    await expect.soft(password).toHaveAttribute('type', 'password');
    await expect.soft(password).toHaveValue('TestPassword123!');
    await expect.soft(toggle).toHaveAttribute('type', 'button', { timeout: 1000 });
    await expect(page.locator('html')).toHaveAttribute('data-login-submit-count', '0');
    await expect(page).toHaveURL((url) => url.pathname === '/login');
  });

  test('TC-LI-006: Forgot Password button navigates correctly', async ({ page, loginPage }) => {
    await loginPage.forgotPasswordButton.click();

    await expect(page).toHaveURL(/\/forgot-password/);
  });

  test('TC-LI-007: Sign Up button navigates correctly', async ({ page, loginPage }) => {
    await loginPage.signUpButton.click();

    await expect(page).toHaveURL(/\/signup/);
  });

  test('TC-LI-008: Refresh clears unsubmitted login values', async ({ page, loginPage }) => {
    await loginPage.fillCredentials('qa-test@example.com', 'TestPassword123!');

    await page.reload({
      waitUntil: 'domcontentloaded',
    });

    await expect(loginPage.emailField).toHaveValue('');
    await expect(loginPage.passwordField).toHaveValue('');
  });

  test('TC-LI-009: Login form supports correct keyboard focus order', async ({
    page,
    loginPage,
  }) => {
    // Start from the email field.
    await loginPage.emailField.focus();
    await expect(loginPage.emailField).toBeFocused();

    // Email -> Password
    await page.keyboard.press('Tab');
    await expect(loginPage.passwordField).toBeFocused();

    // Password -> Password visibility toggle
    await page.keyboard.press('Tab');
    await expect(loginPage.passwordToggle).toBeFocused();

    // Visibility toggle -> Forgot Password
    await page.keyboard.press('Tab');
    await expect(loginPage.forgotPasswordButton).toBeFocused();

    // Forgot Password -> Log In
    await page.keyboard.press('Tab');
    await expect(loginPage.loginButton).toBeFocused();

    // Log In -> Sign Up
    await page.keyboard.press('Tab');
    await expect(loginPage.signUpButton).toBeFocused();
  });

  test('TC-LI-010: Invalid login shows generic error, retains email, and clears password', async ({
    page,
    loginPage,
  }, testInfo) => {
    // Generate a unique invalid email for each project execution.
    // This prevents backend lockout state from one browser
    // affecting another browser.
    const projectName = testInfo.project.name.replace(/[^a-z0-9]/gi, '-');

    const testEmail = `qa-invalid-${projectName}-${Date.now()}@example.com`;

    await loginPage.login(testEmail, 'WrongPassword123!');

    await expect(loginPage.loginError).toHaveText('Invalid email or password.');

    // User should remain on login page.
    await expect(page).toHaveURL(/\/login/);

    // Email should remain populated.
    await expect(loginPage.emailField).toHaveValue(testEmail);

    // Password should be cleared.
    await expect(loginPage.passwordField).toHaveValue('');
  });

  test('TC-LI-011: Valid credentials log in successfully and redirect user', async ({
    page,
    loginPage,
  }) => {
    const email = process.env.SAAYAM_EMAIL;
    const passwordValue = process.env.SAAYAM_PASSWORD;

    if (!email || !passwordValue) {
      const message = 'SAAYAM_EMAIL and SAAYAM_PASSWORD are required for successful login test';
      if (process.env.CI) {
        throw new Error(message);
      }
      test.skip(true, message);
    }

    await loginPage.login(email, passwordValue);

    await expect(page).toHaveURL((url) => url.pathname === '/dashboard', {
      timeout: 45000,
    });
  });
});

test.describe('TC-LI-012: Login viewport layout', () => {
  for (const width of [320, 768, 1024, 1440]) {
    test.describe(`Desktop at ${width}px`, () => {
      test.skip(
        ({ isMobile }) => isMobile,
        'Fixed viewport widths apply to desktop projects only.'
      );
      test.use({ viewport: { width, height: 900 } });

      test(`renders correctly at ${width}px`, async ({ page, loginPage }) => {
        await loginPage.goto();
        await checkLoginLayout(page, loginPage, width);
      });
    });
  }

  test.describe('Mobile device viewport', () => {
    test.skip(
      ({ isMobile }) => !isMobile,
      'The configured device viewport applies to mobile projects only.'
    );

    test('renders correctly at the configured device width', async ({
      page,
      loginPage,
      viewport,
    }) => {
      await loginPage.goto();
      await checkLoginLayout(page, loginPage, viewport.width);
    });
  });
});

async function checkLoginLayout(page, loginPage, width) {
  await expect(loginPage.emailField).toBeVisible();
  await expect(loginPage.passwordField).toBeVisible();
  await expect(loginPage.loginButton).toBeVisible();

  // Verify the page does not introduce horizontal scrolling.
  const hasHorizontalScroll = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });

  expect(hasHorizontalScroll, `Horizontal scrolling detected at ${width}px viewport`).toBeFalsy();

  // Verify important login controls remain inside the viewport.
  const controls = [
    loginPage.emailField,
    loginPage.passwordField,
    loginPage.loginButton,
    loginPage.forgotPasswordButton,
    loginPage.signUpButton,
  ];

  for (const control of controls) {
    const box = await control.boundingBox();

    expect(box, `Control was not rendered at ${width}px viewport`).not.toBeNull();

    expect(box.x, `Control extends beyond left side at ${width}px`).toBeGreaterThanOrEqual(0);

    expect(
      box.x + box.width,
      `Control extends beyond right side at ${width}px`
    ).toBeLessThanOrEqual(width);
  }
}
