import { Locator, Page } from '@playwright/test';

export class AccountSuccessPage {
    // Locators
    private readonly accountCreatedHeading: Locator;
    private readonly myAccountNavigationLink: Locator;

    constructor(page: Page) {
        // Initialize locators with Playwright's recommended selectors
        this.accountCreatedHeading = page.getByRole('heading', {
            name: 'Your Account Has Been Created!',
            exact: true
        });
        this.myAccountNavigationLink = page
            .getByRole('complementary')
            .getByRole('link', { name: 'My Account', exact: true });
    }

    /**
     * Checks whether the account-created confirmation is displayed.
     * @returns Promise<boolean> - true if the confirmation heading is visible
     */
    async isAccountCreatedMessageDisplayed(): Promise<boolean> {
        return this.accountCreatedHeading.isVisible();
    }

    /**
     * Opens the new customer's account from the account navigation.
     */
    async navigateToMyAccount(): Promise<void> {
        try {
            await this.myAccountNavigationLink.click();
        } catch (error) {
            console.log(`Error opening the customer account: ${error}`);
            throw error;
        }
    }
}
