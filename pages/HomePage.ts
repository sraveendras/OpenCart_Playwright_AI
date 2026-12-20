import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly accountNavigation: Locator;
    private readonly myAccountLink: Locator;
    private readonly registerLink: Locator;
    private readonly loginLink: Locator;
    private readonly logoutLink: Locator;
    private readonly searchInput: Locator;
    private readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.accountNavigation = page.getByRole('navigation').first();

        // Initialize locators with Playwright's recommended selectors
        this.myAccountLink = this.accountNavigation.getByRole('link', { name: /My Account/ });
        this.registerLink = this.accountNavigation.getByRole('link', { name: 'Register', exact: true });
        this.loginLink = this.accountNavigation.getByRole('link', { name: 'Login', exact: true });
        this.logoutLink = this.accountNavigation.getByRole('link', { name: 'Logout', exact: true });
        this.searchInput = page.getByRole('textbox', { name: 'Search', exact: true });
        this.shoppingCartLink = this.accountNavigation.getByRole('link', { name: /Shopping Cart/ });
    }

    /**
     * Opens the registration page from the My Account menu.
     */
    async navigateToRegisterPage(): Promise<void> {
        try {
            await this.openAccountMenu();
            await this.registerLink.click();
        } catch (error) {
            console.log(`Error navigating to the registration page: ${error}`);
            throw error;
        }
    }

    /**
     * Opens the login page from the My Account menu.
     */
    async navigateToLoginPage(): Promise<void> {
        try {
            await this.openAccountMenu();
            await this.loginLink.click();
        } catch (error) {
            console.log(`Error navigating to the login page: ${error}`);
            throw error;
        }
    }

    /**
     * Searches the store for a product.
     * @param productName - Product name to search for
     */
    async searchForProduct(productName: string): Promise<void> {
        await this.searchInput.fill(productName);
        await this.searchInput.press('Enter');
        await this.page.waitForURL(/route=product\/search/);
    }

    /**
     * Opens the shopping cart from the store navigation.
     */
    async navigateToShoppingCart(): Promise<void> {
        await this.shoppingCartLink.click();
    }

    /**
     * Checks whether logged-out account options are available.
     * @returns Promise<boolean> - true if Login is available and Logout is not
     */
    async isCustomerLoggedOut(): Promise<boolean> {
        await this.openAccountMenu();
        return (await this.loginLink.isVisible()) && !(await this.logoutLink.isVisible());
    }

    private async openAccountMenu(): Promise<void> {
        const accountMenuIsOpen = await this.loginLink.isVisible()
            || await this.registerLink.isVisible()
            || await this.logoutLink.isVisible();

        if (!accountMenuIsOpen) {
            await this.myAccountLink.click();
        }
    }
}
