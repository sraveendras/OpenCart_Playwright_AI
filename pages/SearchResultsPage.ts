import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly resultsHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with Playwright's recommended selectors
        this.resultsHeading = page.getByRole('heading', {
            name: 'Products meeting the search criteria',
            exact: true
        });
    }

    /**
     * Checks whether product search results are displayed.
     * @returns Promise<boolean> - true if the results heading is visible
     */
    async isSearchResultsPageExists(): Promise<boolean> {
        return this.resultsHeading.isVisible();
    }

    /**
     * Checks whether the named product appears in the search results.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the product link is visible
     */
    async isProductDisplayed(productName: string): Promise<boolean> {
        return this.getProductLink(productName).isVisible();
    }

    /**
     * Opens the named product from the search results.
     * @param productName - Product to open
     */
    async openProduct(productName: string): Promise<void> {
        await this.getProductLink(productName).click();
        await this.page.waitForURL(/route=product\/product/);
    }

    private getProductLink(productName: string): Locator {
        return this.page
            .getByRole('heading', { name: productName, exact: true, level: 4 })
            .getByRole('link', { name: productName, exact: true });
    }
}
