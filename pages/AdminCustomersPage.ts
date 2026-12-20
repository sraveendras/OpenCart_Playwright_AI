import { Locator, Page } from '@playwright/test';

export class AdminCustomersPage {
    private readonly page: Page;

    // Locators
    private readonly customersMenuLink: Locator;
    private readonly customerEmailFilter: Locator;
    private readonly filterButton: Locator;
    private readonly deleteButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with Playwright's recommended selectors
        this.customersMenuLink = page.getByRole('navigation').getByRole('link', { name: /Customers/ }).first();
        this.customerEmailFilter = page.getByLabel('E-Mail', { exact: true });
        this.filterButton = page.getByRole('button', { name: /Filter/ });
        this.deleteButton = page.locator('button[data-original-title="Delete"]');
    }

    /**
     * Opens the customer list in the Admin Portal.
     */
    async openCustomerList(): Promise<void> {
        await this.customersMenuLink.click();

        const customerListLink = this.page
            .getByRole('navigation')
            .getByRole('link', { name: /Customers/ })
            .last();
        await customerListLink.click();
        await this.page.waitForURL(/route=customer\/customer/);
    }

    /**
     * Searches the Admin customer list by email address.
     * @param email - Customer email address
     */
    async searchByEmail(email: string): Promise<void> {
        await this.customerEmailFilter.fill(email);
        await this.filterButton.click();
        await this.getCustomerRow(email).waitFor({ state: 'visible' });
    }

    /**
     * Checks whether the customer appears in the filtered Admin customer list.
     * @param email - Customer email address
     * @returns Promise<boolean> - true if the customer row is visible
     */
    async isCustomerDisplayed(email: string): Promise<boolean> {
        return this.getCustomerRow(email).isVisible();
    }

    /**
     * Reads the visible customer row for field validation.
     * @param email - Customer email address
     * @returns Promise<string> - Text rendered for the customer row
     */
    async getCustomerRowText(email: string): Promise<string> {
        return this.getCustomerRow(email).innerText();
    }

    /**
     * Checks whether the Admin customer row shows the customer as enabled.
     * @param email - Customer email address
     * @returns Promise<boolean> - true if the customer status is Enabled
     */
    async isCustomerEnabled(email: string): Promise<boolean> {
        return this.getCustomerRow(email).getByText('Enabled', { exact: true }).isVisible();
    }

    /**
     * Deletes the test customer after its Admin and database assertions.
     * @param email - Unique email address of the customer created by this test
     */
    async deleteCustomer(email: string): Promise<void> {
        const customerRow = this.getCustomerRow(email);
        await customerRow.getByRole('checkbox').check();
        this.page.once('dialog', async (dialog) => {
            await dialog.accept();
        });
        await this.deleteButton.click();
        await customerRow.waitFor({ state: 'detached' });
    }

    private getCustomerRow(email: string): Locator {
        return this.page.getByRole('row').filter({ hasText: email });
    }
}
