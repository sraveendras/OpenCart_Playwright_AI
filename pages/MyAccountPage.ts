import { Locator, Page } from '@playwright/test';

export class MyAccountPage {
    private readonly accountNavigation: Locator;
    private readonly myAccountLink: Locator;
    // Locators
    private readonly myAccountHeading: Locator;
    private readonly logoutLink: Locator;

    constructor(page: Page) {
        this.accountNavigation = page.getByRole('navigation').first();

        // Initialize locators with Playwright's recommended selectors
        this.myAccountLink = this.accountNavigation.getByRole('link', { name: /My Account/ });
        this.myAccountHeading = page.getByRole('heading', { name: 'My Account', exact: true, level: 2 });
        this.logoutLink = this.accountNavigation.getByRole('link', { name: 'Logout', exact: true });
    }

    /**
     * Checks whether the customer's account page is displayed.
     * @returns Promise<boolean> - true if the account heading is visible
     */
    async isMyAccountPageExists(): Promise<boolean> {
        return this.myAccountHeading.isVisible();
    }

    /**
     * Opens the Logout page from the authenticated My Account menu.
     */
    async navigateToLogoutPage(): Promise<void> {
        if (!(await this.logoutLink.isVisible())) {
            await this.myAccountLink.click();
        }
        await this.logoutLink.click();
    }
}
