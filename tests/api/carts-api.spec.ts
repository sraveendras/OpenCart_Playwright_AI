import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('Carts API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const CART_ID = Number(process.env.CART_ID || 1);
    const USER_ID = Number(process.env.USER_ID || 1);
    const LIMIT = Number(process.env.LIMIT || 3);
    const START_DATE = process.env.START_DATE || '2019-12-10';
    const END_DATE = process.env.END_DATE || '2020-10-10';
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();

    // ---------------------------------------------------------
    // GET - Carts
    // ---------------------------------------------------------

    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_CARTS));
        expect(response.status(), 'All carts should return HTTP 200').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'The carts response should be an array').toBeTruthy();
        expect(carts.length, 'The carts response should not be empty').toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'A valid cart ID should return HTTP 200').toBe(200);

        const cart = await response.json();
        expect(cart.id, 'The returned cart ID should match the requested ID').toBe(CART_ID);
    });

    test('GET - Carts by date range @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(START_DATE))
            .replace('{enddate}', encodeURIComponent(END_DATE));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The cart date-range request should return HTTP 200').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'The date-range response should be an array').toBeTruthy();
        const start = Date.parse(`${START_DATE}T00:00:00Z`);
        const end = Date.parse(`${END_DATE}T23:59:59Z`);
        for (const cart of carts) {
            const cartDate = Date.parse(cart.date);
            expect(Number.isNaN(cartDate), 'Each cart should have a valid date').toBeFalsy();
            expect(cartDate, 'Each cart should be on or after the requested start date').toBeGreaterThanOrEqual(start);
            expect(cartDate, 'Each cart should be on or before the requested end date').toBeLessThanOrEqual(end);
        }
    });

    test('GET - Carts for a user @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The user carts request should return HTTP 200').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'The user carts response should be an array').toBeTruthy();
        for (const cart of carts) {
            expect(cart.userId, 'Each cart should belong to the requested user').toBe(USER_ID);
        }
    });

    test('GET - Carts with limit @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The limited carts request should return HTTP 200').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'The limited carts response should be an array').toBeTruthy();
        expect(carts, `The API should return exactly ${LIMIT} carts`).toHaveLength(LIMIT);
    });

    test('GET - Carts sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Ascending cart sort should return HTTP 200').toBe(200);

        const carts = await response.json();
        const ids = carts.map((cart: { id: number }) => cart.id);
        expect(ids, 'Cart IDs should be in ascending order').toEqual([...ids].sort((a: number, b: number) => a - b));
    });

    test('GET - Carts sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Descending cart sort should return HTTP 200').toBe(200);

        const carts = await response.json();
        const ids = carts.map((cart: { id: number }) => cart.id);
        expect(ids, 'Cart IDs should be in descending order')
            .toEqual([...ids].sort((a: number, b: number) => b - a));
    });

    // ---------------------------------------------------------
    // POST - Create
    // ---------------------------------------------------------

    test('POST - Create cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        const response = await request.post(apiUrl(Routes.CREATE_CART), { data: payload });
        const created = await response.json();

        try {
            expect(response.status(), 'Creating a cart should return HTTP 201').toBe(201);
            expect(created.id, 'The created cart should have a numeric ID').toEqual(expect.any(Number));
            expect(created.userId).toBe(payload.userId);
            expect(created.products).toEqual(payload.products);
        } finally {
            if (Number.isInteger(created.id)) {
                const deleteRoute = Routes.DELETE_CART.replace('{id}', String(created.id));
                const deleteResponse = await request.delete(apiUrl(deleteRoute));
                expect(deleteResponse.status(), 'The created cart should be removed after the test').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // PUT - Update
    // ---------------------------------------------------------

    test('PUT - Update cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
        const route = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
        const response = await request.put(apiUrl(route), { data: payload });
        expect(response.status(), 'Updating a cart should return HTTP 200').toBe(200);

        const updated = await response.json();
        expect(updated.id, 'The updated cart ID should match the request').toBe(CART_ID);
        expect(updated.userId).toBe(payload.userId);
        expect(updated.products[0].quantity).toBe(payload.products[0].quantity);
    });

    // ---------------------------------------------------------
    // DELETE
    // ---------------------------------------------------------

    test('DELETE - Cart by ID @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
        const response = await request.delete(apiUrl(route));
        expect(response.status(), 'Deleting a cart should return HTTP 200').toBe(200);
        expect(await response.json(), 'The API should return a JSON response for deletion').toBeTruthy();
    });

    // ---------------------------------------------------------
    // Schema validation
    // ---------------------------------------------------------

    test('GET - Validate cart response schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The cart schema request should return HTTP 200').toBe(200);

        const cart = await response.json();
        const schema = DataProvider.readJson('./api/schemas/cart_api_schema.json');
        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(cart);
        expect(isValid, `Cart response schema mismatch: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    // ---------------------------------------------------------
    // CRUD workflow
    // ---------------------------------------------------------

    test.describe.serial('Cart CRUD Workflow', () => {
        test('POST, PUT, DELETE - Cart workflow @master @regression @api', async ({ request }) => {
            const payload = RandomDataUtil.generateCartPayload(USER_ID);
            const createResponse = await request.post(apiUrl(Routes.CREATE_CART), { data: payload });
            expect(createResponse.status(), 'Workflow cart creation should return HTTP 201').toBe(201);

            const created = await createResponse.json();
            expect(created.id, 'The workflow should receive a cart ID').toEqual(expect.any(Number));
            expect(created.userId).toBe(payload.userId);
            expect(created.products).toEqual(payload.products);
            const cartId = created.id as number;
            let deleted = false;

            try {
                const updatedPayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
                const updateRoute = Routes.UPDATE_CART.replace('{id}', String(cartId));
                const updateResponse = await request.put(apiUrl(updateRoute), { data: updatedPayload });
                expect(updateResponse.status(), 'Workflow cart update should return HTTP 200').toBe(200);

                const updated = await updateResponse.json();
                expect(updated.id).toBe(cartId);
                expect(updated.userId).toBe(updatedPayload.userId);
                expect(updated.products[0].quantity).toBe(updatedPayload.products[0].quantity);

                const deleteRoute = Routes.DELETE_CART.replace('{id}', String(cartId));
                const deleteResponse = await request.delete(apiUrl(deleteRoute));
                expect(deleteResponse.status(), 'Workflow cart deletion should return HTTP 200').toBe(200);
                deleted = true;
            } finally {
                if (!deleted) {
                    const deleteRoute = Routes.DELETE_CART.replace('{id}', String(cartId));
                    const cleanupResponse = await request.delete(apiUrl(deleteRoute));
                    expect(cleanupResponse.status(), 'The workflow should clean up its created cart').toBe(200);
                }
            }
        });
    });
});
