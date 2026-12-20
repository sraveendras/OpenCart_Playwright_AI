import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('User Registration Flow @master @sanity @regression @web', async ({
    homePage,
    registerPage,
    accountSuccessPage,
    myAccountPage
}) => {
    await test.step('1) Open the application and navigate to My Account > Register', async () => {
        await homePage.navigateToRegisterPage();
    });

    await test.step('2) Verify the registration page is displayed', async () => {
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
    });

    const customer = await test.step('3) Generate unique customer registration details', async () => {
        const details = RandomDataUtil.generateCustomerRegistrationPayload();
        details.email = details.email.replace('@', `.${Date.now()}@`);
        return details;
    });

    await test.step('4) Complete and submit the registration form', async () => {
        await registerPage.completeRegistration(customer);
    });

    await test.step('5) Verify registration success and the account-created confirmation', async () => {
        expect(await accountSuccessPage.isAccountCreatedMessageDisplayed()).toBeTruthy();
    });

    await test.step('6) Verify the new account is available through account navigation', async () => {
        await accountSuccessPage.navigateToMyAccount();
        expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
    });

    console.log('✅ Customer registration completed successfully!');
});
