import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

const envConfig = dotenv.config();

test.describe('Authentication API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USERNAME = process.env.API_USERNAME || envConfig.parsed?.USERNAME || process.env.USERNAME;
    const PASSWORD = process.env.API_PASSWORD || envConfig.parsed?.PASSWORD || process.env.PASSWORD;
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();

    // ---------------------------------------------------------
    // POST - Authentication
    // ---------------------------------------------------------

    test('POST - Login with valid credentials @master @sanity @api', async ({ request }) => {
        if (!USERNAME || !PASSWORD) {
            throw new Error('API_USERNAME and API_PASSWORD, or USERNAME and PASSWORD, must be configured.');
        }

        const response = await request.post(apiUrl(Routes.AUTH_LOGIN), {
            data: { username: USERNAME, password: PASSWORD }
        });

        expect(response.status(), 'Valid credentials should return HTTP 201').toBe(201);

        const responseBody = await response.json();
        expect(responseBody.token, 'The login response should contain an authentication token').toBeTruthy();
        expect(typeof responseBody.token, 'The authentication token should be a string').toBe('string');
        expect(responseBody.token.length, 'The authentication token should not be empty').toBeGreaterThan(0);
    });

    test('POST - Reject invalid credentials @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.AUTH_LOGIN), {
            data: { username: 'invalid-user', password: 'invalid-password' }
        });

        expect(response.status(), 'Invalid credentials should return HTTP 401').toBe(401);

        const errorMessage = await response.text();
        expect(errorMessage, 'The API should explain why authentication failed')
            .toBe('username or password is incorrect');
    });
});
