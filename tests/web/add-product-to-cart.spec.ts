import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Add product to cart test @master @sanity @regression @web', async ({
    homePage,
    searchResultsPage,
    productPage,
    shoppingCartPage
}) => {
    const { productName, productQuantity, totalPrice } = Helper.getProductDetails();

    await test.step('1) Search for the configured product', async () => {
        await homePage.searchForProduct(productName);
        expect(await searchResultsPage.isProductDisplayed(productName)).toBeTruthy();
    });

    await test.step('2) Open and verify the product details', async () => {
        await searchResultsPage.openProduct(productName);
        expect(await productPage.isProductDetailsPageExists(productName)).toBeTruthy();
    });

    await test.step('3) Set quantity and add the product to the cart', async () => {
        await productPage.setQuantity(productQuantity);
        await productPage.addToCart();
        expect(await productPage.isProductAddedToCartMessageDisplayed(productName)).toBeTruthy();
    });

    await test.step('4) Verify product and quantity in the shopping cart', async () => {
        await homePage.navigateToShoppingCart();
        expect(await shoppingCartPage.isShoppingCartPageExists()).toBeTruthy();
        expect(await shoppingCartPage.isProductInCart(productName)).toBeTruthy();
        expect(await shoppingCartPage.getProductQuantity(productName)).toBe(productQuantity);
    });

    console.log(`✅ ${productName} was added to the cart successfully!`);
});
