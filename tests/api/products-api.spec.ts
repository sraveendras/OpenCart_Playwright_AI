import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('Products API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const PRODUCT_ID = Number(process.env.PRODUCT_ID || 1);
    const LIMIT = Number(process.env.LIMIT || 3);
    const CATEGORY = 'electronics';
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();

    // ---------------------------------------------------------
    // GET - Products
    // ---------------------------------------------------------

    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_PRODUCTS));
        expect(response.status(), 'All products should return HTTP 200').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'The products response should be an array').toBeTruthy();
        expect(products.length, 'The products response should not be empty').toBeGreaterThan(0);

        for (const product of products) {
            expect(product.id, 'Each product should have a numeric ID').toEqual(expect.any(Number));
            expect(product.title, 'Each product should have a title').toEqual(expect.any(String));
            expect(product.price, 'Each product should have a numeric price').toEqual(expect.any(Number));
            expect(product.category, 'Each product should have a category').toEqual(expect.any(String));
            expect(product.image, 'Each product should have an image URL').toEqual(expect.any(String));
        }
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'A valid product ID should return HTTP 200').toBe(200);

        const product = await response.json();
        expect(product.id, 'The returned product ID should match the requested ID').toBe(PRODUCT_ID);
        expect(product.title).toEqual(expect.any(String));
        expect(product.price).toEqual(expect.any(Number));
        expect(product.category).toEqual(expect.any(String));
        expect(product.image).toEqual(expect.any(String));
    });

    test('GET - Products with limit @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The limited products request should return HTTP 200').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'The limited products response should be an array').toBeTruthy();
        expect(products, `The API should return exactly ${LIMIT} products`).toHaveLength(LIMIT);
    });

    test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Ascending product sort should return HTTP 200').toBe(200);

        const products = await response.json();
        const ids = products.map((product: { id: number }) => product.id);
        expect(ids, 'Product IDs should be in ascending order').toEqual([...ids].sort((a: number, b: number) => a - b));
    });

    test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Descending product sort should return HTTP 200').toBe(200);

        const products = await response.json();
        const ids = products.map((product: { id: number }) => product.id);
        expect(ids, 'Product IDs should be in descending order')
            .toEqual([...ids].sort((a: number, b: number) => b - a));
    });

    test('GET - All product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_CATEGORIES));
        expect(response.status(), 'Product categories should return HTTP 200').toBe(200);

        const categories = await response.json();
        expect(Array.isArray(categories), 'The categories response should be an array').toBeTruthy();
        expect(categories.length, 'The category list should not be empty').toBeGreaterThan(0);
    });

    test('GET - Products by category @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', encodeURIComponent(CATEGORY));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The category products request should return HTTP 200').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'The category products response should be an array').toBeTruthy();
        expect(products.length, `The ${CATEGORY} category should contain products`).toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category, 'Each result should belong to the requested category').toBe(CATEGORY);
        }
    });

    // ---------------------------------------------------------
    // POST - Create
    // ---------------------------------------------------------

    test('POST - Create product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateProductPayload();
        const response = await request.post(apiUrl(Routes.CREATE_PRODUCT), { data: payload });
        const created = await response.json();

        try {
            expect(response.status(), 'Creating a product should return HTTP 201').toBe(201);
            expect(created.id, 'The created product should have a numeric ID').toEqual(expect.any(Number));
            expect(created.title).toBe(payload.title);
            expect(created.price).toBe(payload.price);
            expect(created.category).toBe(payload.category);
            expect(created.image).toBe(payload.image);
        } finally {
            if (Number.isInteger(created.id)) {
                const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(created.id));
                const deleteResponse = await request.delete(apiUrl(deleteRoute));
                expect(deleteResponse.status(), 'The created product should be removed after the test').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // PUT - Update
    // ---------------------------------------------------------

    test('PUT - Update product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.put(apiUrl(route), { data: payload });
        expect(response.status(), 'Updating a product should return HTTP 200').toBe(200);

        const updated = await response.json();
        expect(updated.id, 'The updated product ID should match the request').toBe(PRODUCT_ID);
        expect(updated.title).toBe(payload.title);
        expect(updated.price).toBe(payload.price);
        expect(updated.category).toBe(payload.category);
    });

    // ---------------------------------------------------------
    // DELETE
    // ---------------------------------------------------------

    test('DELETE - Product by ID @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.delete(apiUrl(route));
        expect(response.status(), 'Deleting a product should return HTTP 200').toBe(200);
        expect(await response.json(), 'The API should return a JSON response for deletion').toBeTruthy();
    });

    // ---------------------------------------------------------
    // Schema validation
    // ---------------------------------------------------------

    test('GET - Validate product response schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'The product schema request should return HTTP 200').toBe(200);

        const product = await response.json();
        const schema = DataProvider.readJson('./api/schemas/product_api_schema.json');
        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(product);
        expect(isValid, `Product response schema mismatch: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    // ---------------------------------------------------------
    // CRUD workflow
    // ---------------------------------------------------------

    test.describe.serial('Product CRUD Workflow', () => {
        test('POST, PUT, DELETE - Product workflow @master @regression @api', async ({ request }) => {
            const payload = RandomDataUtil.generateProductPayload();
            const createResponse = await request.post(apiUrl(Routes.CREATE_PRODUCT), { data: payload });
            expect(createResponse.status(), 'Workflow product creation should return HTTP 201').toBe(201);

            const created = await createResponse.json();
            expect(created.id, 'The workflow should receive a product ID').toEqual(expect.any(Number));
            const productId = created.id as number;
            let deleted = false;

            try {
                const updatedPayload = RandomDataUtil.generateUpdatedProductPayload();
                const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
                const updateResponse = await request.put(apiUrl(updateRoute), { data: updatedPayload });
                expect(updateResponse.status(), 'Workflow product update should return HTTP 200').toBe(200);

                const updated = await updateResponse.json();
                expect(updated.id).toBe(productId);
                expect(updated.title).toBe(updatedPayload.title);
                expect(updated.price).toBe(updatedPayload.price);

                const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
                const deleteResponse = await request.delete(apiUrl(deleteRoute));
                expect(deleteResponse.status(), 'Workflow product deletion should return HTTP 200').toBe(200);
                deleted = true;
            } finally {
                if (!deleted) {
                    const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
                    const cleanupResponse = await request.delete(apiUrl(deleteRoute));
                    expect(cleanupResponse.status(), 'The workflow should clean up its created product').toBe(200);
                }
            }
        });
    });
});
