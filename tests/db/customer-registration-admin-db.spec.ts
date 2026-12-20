import dotenv from 'dotenv';
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';

dotenv.config();

type CustomerColumn = {
    COLUMN_NAME: string;
};

type RegisteredCustomer = {
    firstname: string;
    lastname: string;
    email: string;
    status: number;
    date_added?: Date | string;
};

test('Verify registered customer in UI, Admin, and DB @master @end-to-end @db @web', async ({
    homePage,
    registerPage,
    accountSuccessPage,
    adminLoginPage,
    adminCustomersPage
}) => {
    const customer = RandomDataUtil.generateCustomerRegistrationPayload();
    customer.email = customer.email.replace('@', `.${Date.now()}@`);

    const appUrl = process.env.WEB_APP_URL;
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const databaseName = process.env.DB_NAME;

    if (!appUrl) {
        throw new Error('WEB_APP_URL must be configured for customer verification.');
    }
    if (!adminUsername || !adminPassword) {
        throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured for Admin verification.');
    }
    if (!databaseName) {
        throw new Error('DB_NAME must be configured for database verification.');
    }

    let customerInAdminList = false;

    try {
        await test.step('1) Register a unique customer through the frontend', async () => {
            await homePage.navigateToRegisterPage();
            expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
            await registerPage.completeRegistration(customer);
            expect(await accountSuccessPage.isAccountCreatedMessageDisplayed()).toBeTruthy();
        });

        await test.step('2) Find and verify the customer in the Admin Portal', async () => {
            const adminUrl = new URL('admin/index.php', appUrl).toString();
            await adminLoginPage.open(adminUrl);
            expect(await adminLoginPage.isLoginPageExists()).toBeTruthy();
            await adminLoginPage.login(adminUsername, adminPassword);

            await adminCustomersPage.openCustomerList();
            await adminCustomersPage.searchByEmail(customer.email);
            customerInAdminList = true;
            expect(await adminCustomersPage.isCustomerDisplayed(customer.email)).toBeTruthy();

            const customerRow = await adminCustomersPage.getCustomerRowText(customer.email);
            expect(customerRow).toContain(customer.firstName);
            expect(customerRow).toContain(customer.lastName);
            expect(customerRow).toContain(customer.email);
            expect(await adminCustomersPage.isCustomerEnabled(customer.email)).toBeTruthy();
        });

        await test.step('3) Verify the registered customer in MySQL', async () => {
            const columnResult = await executeQuery(
                'SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?',
                [databaseName, 'oc_customer']
            ) as CustomerColumn[];

            if (columnResult.length === 0) {
                throw new Error('The configured database does not contain the oc_customer table.');
            }

            const columnNames = columnResult.map((column) => column.COLUMN_NAME);
            const requiredColumns = ['firstname', 'lastname', 'email', 'status'];
            for (const column of requiredColumns) {
                expect(columnNames, `oc_customer must contain the ${column} column`).toContain(column);
            }

            const hasDateAdded = columnNames.includes('date_added');
            const selectedColumns = [
                'firstname',
                'lastname',
                'email',
                'status',
                ...(hasDateAdded ? ['date_added'] : [])
            ].map((column) => `\`${column}\``).join(', ');

            const customerRows = await executeQuery(
                `SELECT ${selectedColumns} FROM \`oc_customer\` WHERE email = ?`,
                [customer.email]
            ) as RegisteredCustomer[];

            expect(customerRows, 'Exactly one customer record should match the generated email').toHaveLength(1);

            const [registeredCustomer] = customerRows;
            expect(registeredCustomer.firstname).toBe(customer.firstName);
            expect(registeredCustomer.lastname).toBe(customer.lastName);
            expect(registeredCustomer.email).toBe(customer.email);
            expect(Number(registeredCustomer.status)).toBe(1);
            if (hasDateAdded) {
                expect(registeredCustomer.date_added).toBeTruthy();
            }
        });
    } finally {
        if (customerInAdminList && await adminCustomersPage.isCustomerDisplayed(customer.email)) {
            await adminCustomersPage.deleteCustomer(customer.email);
        }
    }

    console.log('✅ Customer verified in the storefront, Admin Portal, and MySQL.');
});
