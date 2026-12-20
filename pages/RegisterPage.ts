import { Locator, Page } from '@playwright/test';

type CustomerRegistrationDetails = {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
};

export class RegisterPage {
    // Locators
    private readonly registrationHeading: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly telephoneInput: Locator;
    private readonly passwordInput: Locator;
    private readonly passwordConfirmInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        // Initialize locators with Playwright's recommended selectors
        this.registrationHeading = page.getByRole('heading', { name: 'Register Account', exact: true });
        this.firstNameInput = page.getByPlaceholder('First Name');
        this.lastNameInput = page.getByPlaceholder('Last Name');
        this.emailInput = page.getByPlaceholder('E-Mail');
        this.telephoneInput = page.getByPlaceholder('Telephone');
        this.passwordInput = page.getByPlaceholder('Password', { exact: true });
        this.passwordConfirmInput = page.getByPlaceholder('Password Confirm');
        this.privacyPolicyCheckbox = page.getByRole('checkbox');
        this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    }

    /**
     * Checks whether the registration page is displayed.
     * @returns Promise<boolean> - true if the registration heading is visible
     */
    async isRegistrationPageExists(): Promise<boolean> {
        await this.registrationHeading.waitFor({ state: 'visible' });
        return true;
    }

    /**
     * Completes and submits the customer registration form.
     * @param details - Customer details used to create the account
     */
    async completeRegistration(details: CustomerRegistrationDetails): Promise<void> {
        try {
            await this.firstNameInput.fill(details.firstName);
            await this.lastNameInput.fill(details.lastName);
            await this.emailInput.fill(details.email);
            await this.telephoneInput.fill(details.telephone);
            await this.passwordInput.fill(details.password);
            await this.passwordConfirmInput.fill(details.password);
            await this.privacyPolicyCheckbox.check();
            await this.continueButton.click();
        } catch (error) {
            console.log(`Error completing customer registration: ${error}`);
            throw error;
        }
    }
}
