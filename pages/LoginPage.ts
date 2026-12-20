import { Locator, Page } from '@playwright/test';

export class LoginPage {
    // Locators
    private readonly returningCustomerHeading: Locator;
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly loginWarning: Locator;
    private readonly loginAttemptLimitWarning: Locator;

    constructor(page: Page) {
        // Initialize locators with Playwright's recommended selectors
        this.returningCustomerHeading = page.getByRole('heading', {
            name: 'Returning Customer',
            exact: true
        });
        this.emailInput = page.getByLabel('E-Mail Address', { exact: true });
        this.passwordInput = page.getByLabel('Password', { exact: true });
        this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
        this.loginWarning = page.getByText(
            'Warning: No match for E-Mail Address and/or Password.',
            { exact: false }
        );
        this.loginAttemptLimitWarning = page.getByText(
            'Warning: Your account has exceeded allowed number of login attempts.',
            { exact: false }
        );
    }

    /**
     * Checks whether the returning-customer login form is displayed.
     * @returns Promise<boolean> - true if the login form heading is visible
     */
    async isLoginPageExists(): Promise<boolean> {
        return this.returningCustomerHeading.isVisible();
    }

    /**
     * Submits the customer login form.
     * @param email - Configured customer email address
     * @param password - Configured customer password
     */
    async login(email: string, password: string): Promise<void> {
        try {
            await this.emailInput.fill(email);
            await this.passwordInput.fill(password);
            await this.loginButton.click();
        } catch (error) {
            console.log(`Error submitting the customer login form: ${error}`);
            throw error;
        }
    }

    /**
     * Checks whether OpenCart displays the invalid-credentials warning.
     * @returns Promise<boolean> - true if the warning is visible
     */
    async isLoginWarningDisplayed(): Promise<boolean> {
        return (await this.loginWarning.isVisible()) || this.loginAttemptLimitWarning.isVisible();
    }

    /**
     * Checks whether browser-required login fields are invalid.
     */
    async isLoginFormValidationDisplayed(): Promise<boolean> {
        const emailInvalid = await this.emailInput.evaluate(
            (input) => !(input as HTMLInputElement).validity.valid
        );
        const passwordInvalid = await this.passwordInput.evaluate(
            (input) => !(input as HTMLInputElement).validity.valid
        );
        return emailInvalid || passwordInvalid;
    }
}
