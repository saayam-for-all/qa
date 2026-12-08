class LoginPage {
  constructor(page) {
    this.page = page;
    const panel = page.getByRole('main');
    this.heading = panel.getByRole('heading', { level: 1, name: /^log in$/i });
    this.emailField = panel.getByLabel('Email', { exact: true });
    this.passwordField = panel.getByLabel('Password', { exact: true });
    // Scope the unnamed toggle to the password field wrapper until it has an accessible name.
    this.passwordToggle = panel
      .locator('div:has(> #password)')
      .getByRole('button', { name: '', exact: true });
    this.loginButton = panel.getByRole('button', { name: 'Log In', exact: true });
    this.forgotPasswordButton = panel.getByRole('button', { name: /^forgot password/i });
    this.signUpButton = panel.getByRole('button', { name: /^sign up$/i });
    this.googleButton = panel.getByRole('button', { name: 'Google', exact: true });
    this.facebookButton = panel.getByRole('button', { name: 'Facebook', exact: true });
    this.linkedinButton = panel.getByRole('button', { name: 'LinkedIn', exact: true });

    // The app renders errors as plain paragraphs without alert roles or test IDs.
    this.emailError = panel.getByText(/^email address is required/i).filter({ visible: true });
    this.passwordError = panel.getByText(/^password is required/i).filter({ visible: true });
    this.loginError = panel.getByText(/^invalid email or password/i).filter({ visible: true });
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
