import { Locator, Page } from '@playwright/test';

export class AdminLoginPage {
    // Locators
    private readonly loginHeading: Locator;
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly securityNoticeCloseButton: Locator;

    constructor(private readonly page: Page) {
        // Initialize locators with Playwright's recommended selectors
        this.loginHeading = page.getByRole('heading', { name: /Please enter your login details/ });
        this.usernameInput = page.getByRole('textbox', { name: 'Username', exact: true });
        this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
        this.loginButton = page.getByRole('button', { name: /Login/ });
        this.securityNoticeCloseButton = page.locator('#modal-security button').first();
    }

    /**
     * Opens the configured Admin Portal.
     * @param adminUrl - Admin Portal URL derived from the configured application URL
     */
    async open(adminUrl: string): Promise<void> {
        await this.page.goto(adminUrl);
    }

    /**
     * Checks whether the Admin Portal login page is displayed.
     * @returns Promise<boolean> - true if the login heading is visible
     */
    async isLoginPageExists(): Promise<boolean> {
        return this.loginHeading.isVisible();
    }

    /**
     * Submits the configured administrator credentials.
     * @param username - Administrator username
     * @param password - Administrator password
     */
    async login(username: string, password: string): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
        await this.page.waitForURL(/route=common\/dashboard/);

        if (await this.securityNoticeCloseButton.isVisible()) {
            await this.securityNoticeCloseButton.click();
        }
    }
}
