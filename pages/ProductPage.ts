import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly addToCartSuccessAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with Playwright's recommended selectors
        this.quantityInput = page.getByRole('textbox', { name: 'Qty', exact: true });
        this.addToCartButton = page.getByRole('button', { name: 'Add to Cart', exact: true });
        this.addToCartSuccessAlert = page.locator('.alert-success');
    }

    /**
     * Checks whether the expected product details are displayed.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the product heading is visible
     */
    async isProductDetailsPageExists(productName: string): Promise<boolean> {
        await this.page
            .getByRole('heading', { name: productName, exact: true, level: 1 })
            .waitFor({ state: 'visible' });
        return true;
    }

    /**
     * Checks whether the expected product price is displayed.
     * @param price - Expected product price
     * @returns Promise<boolean> - true if the price heading is visible
     */
    async isProductPriceDisplayed(price: string): Promise<boolean> {
        return this.page.getByRole('heading', { name: price, exact: true, level: 2 }).isVisible();
    }

    /**
     * Sets the quantity for the product.
     * @param quantity - Requested product quantity
     */
    async setQuantity(quantity: string): Promise<void> {
        await this.quantityInput.fill(quantity);
    }

    /**
     * Adds the product to the shopping cart and waits for confirmation.
     */
    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
        await this.addToCartSuccessAlert.waitFor({ state: 'visible' });
    }

    /**
     * Checks whether OpenCart confirms the product was added.
     * @param productName - Added product name
     * @returns Promise<boolean> - true if the matching success alert is visible
     */
    async isProductAddedToCartMessageDisplayed(productName: string): Promise<boolean> {
        return this.addToCartSuccessAlert
            .filter({ hasText: `Success: You have added ${productName} to your shopping cart!` })
            .isVisible();
    }
}
