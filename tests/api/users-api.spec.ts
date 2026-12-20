import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('Users API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID || 1);
    const LIMIT = Number(process.env.LIMIT || 3);
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();

    // ---------------------------------------------------------
    // GET - Users
    // ---------------------------------------------------------

    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_USERS));
        expect(response.status(), 'All users should return HTTP 200').toBe(200);

        const users = await response.json();
        expect(Array.isArray(users), 'The users response should be an array').toBeTruthy();
        expect(users.length, 'The users response should not be empty').toBeGreaterThan(0);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'A valid user ID should return HTTP 200').toBe(200);

        const user = await response.json();
        expect(user.id, 'The returned user ID should match the requested ID').toBe(USER_ID);
    });

    test('GET - Users with limit @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The limited users request should return HTTP 200').toBe(200);

        const users = await response.json();
        expect(Array.isArray(users), 'The limited users response should be an array').toBeTruthy();
        expect(users, `The API should return exactly ${LIMIT} users`).toHaveLength(LIMIT);
    });

    test('GET - Users sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Ascending user sort should return HTTP 200').toBe(200);

        const users = await response.json();
        const ids = users.map((user: { id: number }) => user.id);
        expect(ids, 'User IDs should be in ascending order').toEqual([...ids].sort((a: number, b: number) => a - b));
    });

    test('GET - Users sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Descending user sort should return HTTP 200').toBe(200);

        const users = await response.json();
        const ids = users.map((user: { id: number }) => user.id);
        expect(ids, 'User IDs should be in descending order')
            .toEqual([...ids].sort((a: number, b: number) => b - a));
    });

    // ---------------------------------------------------------
    // POST - Create
    // ---------------------------------------------------------

    test('POST - Create user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserPayload();
        const response = await request.post(apiUrl(Routes.CREATE_USER), { data: payload });
        const created = await response.json();

        try {
            expect(response.status(), 'Creating a user should return HTTP 201').toBe(201);
            expect(created.id, 'The created user should have a numeric ID').toEqual(expect.any(Number));
        } finally {
            if (Number.isInteger(created.id)) {
                const deleteRoute = Routes.DELETE_USER.replace('{id}', String(created.id));
                const deleteResponse = await request.delete(apiUrl(deleteRoute));
                expect(deleteResponse.status(), 'The created user should be removed after the test').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // PUT - Update
    // ---------------------------------------------------------

    test('PUT - Update user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserUpdatePayload();
        const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
        const response = await request.put(apiUrl(route), { data: payload });
        expect(response.status(), 'Updating a user should return HTTP 200').toBe(200);

        const updated = await response.json();
        expect(updated.username).toBe(payload.username);
        expect(updated.email).toBe(payload.email);
        expect(updated.name.firstname).toBe(payload.name.firstname);
        expect(updated.name.lastname).toBe(payload.name.lastname);
    });

    // ---------------------------------------------------------
    // DELETE
    // ---------------------------------------------------------

    test('DELETE - User by ID @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
        const response = await request.delete(apiUrl(route));
        expect(response.status(), 'Deleting a user should return HTTP 200').toBe(200);
        expect(await response.json(), 'The API should return a JSON response for deletion').toBeTruthy();
    });

    // ---------------------------------------------------------
    // Schema validation
    // ---------------------------------------------------------

    test('GET - Validate user response schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The user schema request should return HTTP 200').toBe(200);

        const user = await response.json();
        const schema = DataProvider.readJson('./api/schemas/user_api_schema.json');
        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(user);
        expect(isValid, `User response schema mismatch: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    // ---------------------------------------------------------
    // CRUD workflow
    // ---------------------------------------------------------

    test.describe.serial('User CRUD Workflow', () => {
        test('POST, PUT, DELETE - User workflow @master @regression @api', async ({ request }) => {
            const payload = RandomDataUtil.generateUserPayload();
            const createResponse = await request.post(apiUrl(Routes.CREATE_USER), { data: payload });
            expect(createResponse.status(), 'Workflow user creation should return HTTP 201').toBe(201);

            const created = await createResponse.json();
            expect(created.id, 'The workflow should receive a user ID').toEqual(expect.any(Number));
            const userId = created.id as number;
            let deleted = false;

            try {
                const updatedPayload = RandomDataUtil.generateUserUpdatePayload();
                const updateRoute = Routes.UPDATE_USER.replace('{id}', String(userId));
                const updateResponse = await request.put(apiUrl(updateRoute), { data: updatedPayload });
                expect(updateResponse.status(), 'Workflow user update should return HTTP 200').toBe(200);

                const updated = await updateResponse.json();
                expect(updated.username).toBe(updatedPayload.username);
                expect(updated.name.firstname).toBe(updatedPayload.name.firstname);
                expect(updated.name.lastname).toBe(updatedPayload.name.lastname);

                const deleteRoute = Routes.DELETE_USER.replace('{id}', String(userId));
                const deleteResponse = await request.delete(apiUrl(deleteRoute));
                expect(deleteResponse.status(), 'Workflow user deletion should return HTTP 200').toBe(200);
                deleted = true;
            } finally {
                if (!deleted) {
                    const deleteRoute = Routes.DELETE_USER.replace('{id}', String(userId));
                    const cleanupResponse = await request.delete(apiUrl(deleteRoute));
                    expect(cleanupResponse.status(), 'The workflow should clean up its created user').toBe(200);
                }
            }
        });
    });
});
