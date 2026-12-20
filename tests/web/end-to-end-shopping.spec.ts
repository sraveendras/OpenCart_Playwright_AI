import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test('End-to-end shopping flow @master @e2e @sanity @regression @web', async ({
    homePage,
    loginPage,
    logoutPage,
    registerPage,
    accountSuccessPage,
    myAccountPage,
    searchResultsPage,
    productPage,
    shoppingCartPage
}) => {
    test.setTimeout(60_000);

    const customer = RandomDataUtil.generateCustomerRegistrationPayload();
    customer.email = customer.email.replace('@', `.${Date.now()}@`);
    const { productName, productQuantity, totalPrice } = Helper.getProductDetails();

    await test.step('1) Register a new customer with unique data', async () => {
        await homePage.navigateToRegisterPage();
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
        await registerPage.completeRegistration(customer);
        expect(await accountSuccessPage.isAccountCreatedMessageDisplayed()).toBeTruthy();
    });

    await test.step('2) Log out the newly registered customer', async () => {
        await accountSuccessPage.navigateToMyAccount();
        await myAccountPage.navigateToLogoutPage();
        expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
        await logoutPage.continueToHomePage();
    });

    await test.step('3) Log back in with the new customer credentials', async () => {
        await homePage.navigateToLoginPage();
        await loginPage.login(customer.email, customer.password);
        expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('4) Search for the configured product', async () => {
        await homePage.searchForProduct(productName);
        expect(await searchResultsPage.isProductDisplayed(productName)).toBeTruthy();
    });

    await test.step('5) Open product details and verify the product price', async () => {
        await searchResultsPage.openProduct(productName);
        expect(await productPage.isProductDetailsPageExists(productName)).toBeTruthy();
        expect(await productPage.isProductPriceDisplayed(totalPrice)).toBeTruthy();
    });

    await test.step('6) Add the product to the cart', async () => {
        await productPage.setQuantity(productQuantity);
        await productPage.addToCart();
        expect(await productPage.isProductAddedToCartMessageDisplayed(productName)).toBeTruthy();
    });

    await test.step('7) Verify the cart product, quantity, unit price, and total', async () => {
        await homePage.navigateToShoppingCart();
        expect(await shoppingCartPage.isShoppingCartPageExists()).toBeTruthy();
        expect(await shoppingCartPage.isProductInCart(productName)).toBeTruthy();
        expect(await shoppingCartPage.getProductQuantity(productName)).toBe(productQuantity);
        expect(await shoppingCartPage.isProductUnitPriceDisplayed(productName, totalPrice)).toBeTruthy();
        expect(await shoppingCartPage.isCartTotalDisplayed(totalPrice)).toBeTruthy();
    });

    console.log('✅ End-to-end customer shopping flow completed successfully!');
});
