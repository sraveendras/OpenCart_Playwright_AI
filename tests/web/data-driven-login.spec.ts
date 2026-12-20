import { resolve } from 'node:path';
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

type LoginTestRow = {
    testName: string;
    email?: string;
    password?: string;
    expected: 'success' | 'failure';
};

function isLoginTestRow(value: unknown): value is LoginTestRow {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const row = value as Record<string, unknown>;
    return typeof row.testName === 'string'
        && (row.email === undefined || typeof row.email === 'string')
        && (row.password === undefined || typeof row.password === 'string')
        && (row.expected === 'success' || row.expected === 'failure');
}

const rawLoginData: unknown = DataProvider.readJson(
    resolve(process.cwd(), 'testdata', 'opencart_logindata.json')
);

if (!Array.isArray(rawLoginData)) {
    throw new Error('Login test data must be a JSON array.');
}

const loginRows = rawLoginData.filter(isLoginTestRow);

if (loginRows.length === 0) {
    throw new Error('No usable login rows were found in the configured JSON test data.');
}

loginRows.forEach((row, index) => {
    test(`${row.testName} data row ${index + 1} @master @datadriven @web`, async ({
        homePage,
        loginPage,
        myAccountPage,
        registerPage,
        accountSuccessPage,
        logoutPage
    }) => {
        if (row.expected === 'success') {
            test.setTimeout(60_000);
        }

        let email = row.email?.trim() ?? '';
        let password = row.password?.trim() ?? '';

        if (row.expected === 'success') {
            const customer = RandomDataUtil.generateCustomerRegistrationPayload();
            customer.email = customer.email.replace('@', `.${Date.now()}@`);
            email = customer.email;
            password = customer.password;

            await test.step('1) Create an isolated customer for the valid-login row', async () => {
                await homePage.navigateToRegisterPage();
                expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
                await registerPage.completeRegistration(customer);
                expect(await accountSuccessPage.isAccountCreatedMessageDisplayed()).toBeTruthy();
                await accountSuccessPage.navigateToMyAccount();
                await myAccountPage.navigateToLogoutPage();
                await logoutPage.continueToHomePage();
            });
        }

        await test.step('2) Open the login page', async () => {
            await homePage.navigateToLoginPage();
            expect(await loginPage.isLoginPageExists()).toBeTruthy();
        });

        await test.step('3) Submit the credentials for this data row', async () => {
            await loginPage.login(email, password);
        });

        await test.step('4) Verify the actual login result matches the data row', async () => {
            if (row.expected === 'success') {
                expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
            } else {
                const rejectedByForm = await loginPage.isLoginFormValidationDisplayed();
                if (!rejectedByForm) {
                    await expect.poll(() => loginPage.isLoginWarningDisplayed())
                        .toBeTruthy();
                }
                expect(await myAccountPage.isMyAccountPageExists()).toBeFalsy();
            }
        });

        console.log(`✅ Completed ${row.testName} data row ${index + 1}.`);
    });
});
