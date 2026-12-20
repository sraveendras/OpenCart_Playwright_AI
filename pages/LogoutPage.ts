import { Locator, Page } from '@playwright/test';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly logoutHeading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with Playwright's recommended selectors
        this.logoutHeading = page.getByRole('heading', { name: 'Account Logout', exact: true });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Checks whether the logout confirmation page is displayed.
     * @returns Promise<boolean> - true if the logout heading is visible
     */
    async isLogoutPageExists(): Promise<boolean> {
        return this.logoutHeading.isVisible();
    }

    /**
     * Continues to the store homepage after logout.
     */
    async continueToHomePage(): Promise<void> {
        await this.continueLink.click();
        await this.page.waitForURL(/route=common\/home/);
    }
}
