import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('User login test @master @sanity @regression @web', async ({
    homePage,
    loginPage,
    myAccountPage,
    registerPage,
    accountSuccessPage,
    logoutPage
}) => {
    test.setTimeout(60_000);

    const customer = RandomDataUtil.generateCustomerRegistrationPayload();
    customer.email = customer.email.replace('@', `.${Date.now()}@`);

    await test.step('1) Create a customer with valid login credentials', async () => {
        await homePage.navigateToRegisterPage();
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
        await registerPage.completeRegistration(customer);
        expect(await accountSuccessPage.isAccountCreatedMessageDisplayed()).toBeTruthy();
    });

    await test.step('2) Log out the new customer and open the login page', async () => {
        await accountSuccessPage.navigateToMyAccount();
        await myAccountPage.navigateToLogoutPage();
        await logoutPage.continueToHomePage();
        await homePage.navigateToLoginPage();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('3) Submit the new customer login credentials', async () => {
        await loginPage.login(customer.email, customer.password);
    });

    await test.step('4) Verify the customer reaches the authenticated My Account area', async () => {
        expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
    });

    console.log('✅ Customer login completed successfully!');
});
