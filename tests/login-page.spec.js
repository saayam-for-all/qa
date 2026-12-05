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

    await expect(loginPage.emailError).toBeVisible();
    await expect(loginPage.emailError).toHaveText(/email address is required/i);
  });

  test('TC-LI-003: Blank password validation is displayed', async ({ loginPage }) => {
    await loginPage.emailField.fill('qa-test@example.com');
    await loginPage.loginButton.click();

    await expect(loginPage.passwordError).toBeVisible();
    await expect(loginPage.passwordError).toHaveText(/password is required/i);
  });

  test('TC-LI-004: Password is masked by default', async ({ loginPage }) => {
    await expect(loginPage.passwordField).toHaveAttribute('type', 'password');
  });

  test('TC-LI-005: Password visibility toggle preserves entered value', async ({ loginPage }) => {
    const password = loginPage.passwordField;

    const visibilityToggle = loginPage.passwordToggle;

    await password.fill('TestPassword123!');

    // Password should be masked by default.
    await expect(password).toHaveAttribute('type', 'password');
    await expect(password).toHaveValue('TestPassword123!');

    // Show password.
    await visibilityToggle.click();

    await expect(password).toHaveAttribute('type', 'text');
    await expect(password).toHaveValue('TestPassword123!');

    // Hide password again.
    await visibilityToggle.click();

    await expect(password).toHaveAttribute('type', 'password');
    await expect(password).toHaveValue('TestPassword123!');
  });

  test('TC-LI-006: Forgot Password link navigates correctly', async ({
    page,
    loginPage,
  }) => {
    await loginPage.forgotPasswordButton.click();

    await expect(page).toHaveURL(/\/forgot-password/);
  });

  test('TC-LI-007: Sign Up link navigates correctly', async ({ page, loginPage }) => {
    await loginPage.signUpButton.click();

    await expect(page).toHaveURL(/\/signup/);
  });

  test('TC-LI-008: Refresh clears unsubmitted login values', async ({
    page,
    loginPage,
  }) => {
    const email = loginPage.emailField;
    const password = loginPage.passwordField;

    await loginPage.fillCredentials('qa-test@example.com', 'TestPassword123!');

    await page.reload({
      waitUntil: 'domcontentloaded',
    });

    await expect(email).toHaveValue('');
    await expect(password).toHaveValue('');
  });

  test('TC-LI-009: Login form supports correct keyboard focus order', async ({
    page,
    loginPage,
  }) => {
    const email = loginPage.emailField;
    const password = loginPage.passwordField;

    const visibilityToggle = loginPage.passwordToggle;

    const forgotPassword = loginPage.forgotPasswordButton;

    const loginButton = loginPage.loginButton;

    const signUp = loginPage.signUpButton;

    // Start from the email field.
    await email.focus();
    await expect(email).toBeFocused();

    // Email -> Password
    await page.keyboard.press('Tab');
    await expect(password).toBeFocused();

    // Password -> Password visibility toggle
    await page.keyboard.press('Tab');
    await expect(visibilityToggle).toBeFocused();

    // Visibility toggle -> Forgot Password
    await page.keyboard.press('Tab');
    await expect(forgotPassword).toBeFocused();

    // Forgot Password -> Log In
    await page.keyboard.press('Tab');
    await expect(loginButton).toBeFocused();

    // Log In -> Sign Up
    await page.keyboard.press('Tab');
    await expect(signUp).toBeFocused();
  });

  test('TC-LI-010: Invalid login shows generic error, retains email, and clears password', async ({
    page,
    loginPage,
  }, testInfo) => {
    const email = loginPage.emailField;
    const password = loginPage.passwordField;

    // Generate a unique invalid email for each project execution.
    // This prevents backend lockout state from one browser
    // affecting another browser.
    const projectName = testInfo.project.name.replace(
      /[^a-z0-9]/gi,
      '-'
    );

    const testEmail =
      `qa-invalid-${projectName}-${Date.now()}@example.com`;

    await loginPage.login(testEmail, 'WrongPassword123!');

    await expect(loginPage.loginError).toBeVisible();
    await expect(loginPage.loginError).toHaveText('Invalid email or password.');

    // User should remain on login page.
    await expect(page).toHaveURL(/\/login/);

    // Email should remain populated.
    await expect(email).toHaveValue(testEmail);

    // Password should be cleared.
    await expect(password).toHaveValue('');
  });

  test('TC-LI-011: Valid credentials log in successfully and redirect user', async ({
    page,
    loginPage,
  }) => {
    const email = process.env.SAAYAM_EMAIL;
    const passwordValue = process.env.SAAYAM_PASSWORD;

    test.skip(
      !email || !passwordValue,
      'SAAYAM_EMAIL and SAAYAM_PASSWORD are required for successful login test'
    );

    await loginPage.login(email, passwordValue);

    // Functional login validation.
    // Allow sufficient time for backend authentication and redirect.
    await expect(page).not.toHaveURL(/\/login/, {
      timeout: 15000,
    });
  });

  test('TC-LI-012: Login page renders correctly across required viewport widths', async ({
    page,
    loginPage,
  }) => {
    const viewportWidths = [320, 768, 1024, 1440];

    for (const width of viewportWidths) {
      await page.setViewportSize({
        width,
        height: 900,
      });

      await loginPage.goto();

      const email = loginPage.emailField;
      const password = loginPage.passwordField;

      const loginButton = loginPage.loginButton;

      await expect(email).toBeVisible();
      await expect(password).toBeVisible();
      await expect(loginButton).toBeVisible();

      // Verify the page does not introduce horizontal scrolling.
      const hasHorizontalScroll = await page.evaluate(() => {
        return (
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
        );
      });

      expect(
        hasHorizontalScroll,
        `Horizontal scrolling detected at ${width}px viewport`
      ).toBeFalsy();

      // Verify important login controls remain inside the viewport.
      const controls = [
        email,
        password,
        loginButton,
        loginPage.forgotPasswordButton,
        loginPage.signUpButton,
      ];

      for (const control of controls) {
        const box = await control.boundingBox();

        expect(
          box,
          `Control was not rendered at ${width}px viewport`
        ).not.toBeNull();

        expect(
          box.x,
          `Control extends beyond left side at ${width}px`
        ).toBeGreaterThanOrEqual(0);

        expect(
          box.x + box.width,
          `Control extends beyond right side at ${width}px`
        ).toBeLessThanOrEqual(width);
      }
    }
  });
});
