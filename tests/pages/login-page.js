class LoginPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1, name: /^log in$/i });
    const panel = this.heading.locator('..');
    this.emailField = page.locator('#email');
    this.passwordField = page.locator('#password');
    this.passwordToggle = this.passwordField.locator('xpath=following-sibling::button');
    this.loginButton = panel.getByRole('button', { name: 'Log In', exact: true });
    this.forgotPasswordButton = panel.getByRole('button', { name: /^forgot password/i });
    this.signUpButton = panel.getByRole('button', { name: /^sign up$/i });
    this.googleButton = panel.getByRole('button', { name: 'Google', exact: true });
    this.facebookButton = panel.getByRole('button', { name: 'Facebook', exact: true });
    this.linkedinButton = panel.getByRole('button', { name: 'LinkedIn', exact: true });

    this.emailError = this.emailField.locator('xpath=following-sibling::p');
    this.passwordError = this.passwordField.locator('xpath=../following-sibling::p');
    this.loginError = this.loginButton.locator('xpath=following-sibling::*[1][self::p]');
    this.authAlert = panel.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/login', { waitUntil: 'domcontentloaded' });
  }

  async fillCredentials(email, password) {
    await this.emailField.fill(email);
    await this.passwordField.fill(password);
  }

  async login(email, password) {
    await this.fillCredentials(email, password);
    await this.loginButton.click();
  }
}

module.exports = { LoginPage };
