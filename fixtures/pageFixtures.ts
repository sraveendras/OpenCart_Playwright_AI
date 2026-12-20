import { test as base } from '@playwright/test';
import dotenv from 'dotenv';
import { AdminCustomersPage } from '../pages/AdminCustomersPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AccountSuccessPage } from '../pages/AccountSuccessPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { LogoutPage } from '../pages/LogoutPage';
import { MyAccountPage } from '../pages/MyAccountPage';
import { ProductPage } from '../pages/ProductPage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { ShoppingCartPage } from '../pages/ShoppingCartPage';
import { RegisterPage } from '../pages/RegisterPage';

dotenv.config();

const appUrl = process.env.WEB_APP_URL;

if (!appUrl) {
    throw new Error('WEB_APP_URL must be configured in the environment.');
}

type PageFixtures = {
    adminLoginPage: AdminLoginPage;
    adminCustomersPage: AdminCustomersPage;
    homePage: HomePage;
    loginPage: LoginPage;
    logoutPage: LogoutPage;
    registerPage: RegisterPage;
    accountSuccessPage: AccountSuccessPage;
    myAccountPage: MyAccountPage;
    searchResultsPage: SearchResultsPage;
    productPage: ProductPage;
    shoppingCartPage: ShoppingCartPage;
};

export const test = base.extend<PageFixtures>({
    adminLoginPage: async ({ page }, use) => {
        await use(new AdminLoginPage(page));
    },
    adminCustomersPage: async ({ page }, use) => {
        await use(new AdminCustomersPage(page));
    },
    homePage: async ({ page }, use) => {
        await page.goto(appUrl);
        await use(new HomePage(page));
    },
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    logoutPage: async ({ page }, use) => {
        await use(new LogoutPage(page));
    },
    registerPage: async ({ page }, use) => {
        await use(new RegisterPage(page));
    },
    accountSuccessPage: async ({ page }, use) => {
        await use(new AccountSuccessPage(page));
    },
    myAccountPage: async ({ page }, use) => {
        await use(new MyAccountPage(page));
    },
    searchResultsPage: async ({ page }, use) => {
        await use(new SearchResultsPage(page));
    },
    productPage: async ({ page }, use) => {
        await use(new ProductPage(page));
    },
    shoppingCartPage: async ({ page }, use) => {
        await use(new ShoppingCartPage(page));
    }
});

test.afterEach(async ({ page, context }) => {
    if (!page.isClosed()) {
        await page.close();
    }
    await context.close();
});

export { expect } from '@playwright/test';
