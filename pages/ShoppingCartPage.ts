import { Locator, Page } from '@playwright/test';

export class ShoppingCartPage {
    private readonly page: Page;

    // Locators
    private readonly cartHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with Playwright's recommended selectors
        this.cartHeading = page.getByRole('heading', { name: /Shopping Cart/, exact: false, level: 1 });
    }

    /**
     * Checks whether the shopping cart page is displayed.
     * @returns Promise<boolean> - true if the cart heading is visible
     */
    async isShoppingCartPageExists(): Promise<boolean> {
        return this.cartHeading.isVisible();
    }

    /**
     * Checks whether the named product is present in the cart.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the product link is visible
     */
    async isProductInCart(productName: string): Promise<boolean> {
        return this.getProductRow(productName).isVisible();
    }

    /**
     * Reads the quantity displayed for the named cart product.
     * @param productName - Product name in the cart
     * @returns Promise<string> - Displayed quantity
     */
    async getProductQuantity(productName: string): Promise<string> {
        return this.getProductRow(productName).getByRole('textbox').inputValue();
    }

    /**
     * Checks the unit price displayed for the named cart product.
     * @param productName - Product name in the cart
     * @param price - Expected unit price
     * @returns Promise<boolean> - true if the expected price is shown
     */
    async isProductUnitPriceDisplayed(productName: string, price: string): Promise<boolean> {
        return this.getProductRow(productName)
            .getByRole('cell', { name: price, exact: true })
            .first()
            .isVisible();
    }

    /**
     * Checks the total shown in the cart summary.
     * @param total - Expected cart total
     * @returns Promise<boolean> - true if the expected total is shown
     */
    async isCartTotalDisplayed(total: string): Promise<boolean> {
        return this.page.getByRole('table')
            .last()
            .getByRole('row')
            .filter({ hasText: 'Total:' })
            .getByRole('cell', { name: total, exact: true })
            .isVisible();
    }

    private getProductRow(productName: string): Locator {
        return this.page.getByRole('row').filter({ hasText: productName });
    }
}
