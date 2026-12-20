import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Logout Flow @master @sanity @regression @web', async ({
    homePage,
    loginPage,
    logoutPage,
    registerPage,
    accountSuccessPage,
    myAccountPage
}) => {
    const customer = RandomDataUtil.generateCustomerRegistrationPayload();
    customer.email = customer.email.replace('@', `.${Date.now()}@`);

    await test.step('1) Create an isolated customer for this logout test', async () => {
        await homePage.navigateToRegisterPage();
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
        await registerPage.completeRegistration(customer);
        expect(await accountSuccessPage.isAccountCreatedMessageDisplayed()).toBeTruthy();
    });

    await test.step('2) Log in with the created customer credentials', async () => {
        await accountSuccessPage.navigateToMyAccount();
        await myAccountPage.navigateToLogoutPage();
        await logoutPage.continueToHomePage();

        await homePage.navigateToLoginPage();
        await loginPage.login(customer.email, customer.password);
        expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('3) Open Logout and verify the confirmation page', async () => {
        await myAccountPage.navigateToLogoutPage();
        expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
    });

    await test.step('4) Continue to the homepage and verify logged-out navigation', async () => {
        await logoutPage.continueToHomePage();
        expect(await homePage.isCustomerLoggedOut()).toBeTruthy();
    });

    console.log('✅ Customer logout completed successfully!');
});
