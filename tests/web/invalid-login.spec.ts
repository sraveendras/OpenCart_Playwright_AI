import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Invalid login test @master @sanity @regression @web', async ({
    homePage,
    loginPage,
    myAccountPage
}) => {
    const invalidEmail = RandomDataUtil.getEmail();
    const invalidPassword = RandomDataUtil.getPassword();

    await test.step('1) Navigate to My Account > Login', async () => {
        await homePage.navigateToLoginPage();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('2) Submit invalid customer credentials', async () => {
        await loginPage.login(invalidEmail, invalidPassword);
    });

    await test.step('3) Verify login is rejected with the expected warning', async () => {
        expect(await loginPage.isLoginWarningDisplayed()).toBeTruthy();
        expect(await myAccountPage.isMyAccountPageExists()).toBeFalsy();
    });

    console.log('✅ Invalid customer login was rejected as expected!');
});
