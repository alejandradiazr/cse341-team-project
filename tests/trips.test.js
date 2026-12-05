import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('GET /api/trips pagination', () => {
    test('returns the first page with default pagination values', async () => {
        const response = await request(app).get('/api/trips');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(6);
        expect(response.body.pagination).toEqual({
            page: 1,
            limit: 10,
            totalItems: 6,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false
        });
    });

    test('returns the requested page and limit', async () => {
        const response = await request(app).get('/api/trips?page=2&limit=2');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data[0].id).toBe('gorge-explorer');
        expect(response.body.data[1].id).toBe('romantic-gorge');
        expect(response.body.pagination).toEqual({
            page: 2,
            limit: 2,
            totalItems: 6,
            totalPages: 3,
            hasNextPage: true,
            hasPreviousPage: true
        });
    });

    test('returns an empty array when the requested page has no results', async () => {
        const response = await request(app).get('/api/trips?page=4&limit=2');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.pagination.totalItems).toBe(6);
        expect(response.body.pagination.totalPages).toBe(3);
        expect(response.body.pagination.hasNextPage).toBe(false);
        expect(response.body.pagination.hasPreviousPage).toBe(true);
    });

    test.each([
        ['page=abc'],
        ['page=0'],
        ['page=-1'],
        ['page=1.5'],
        ['limit=abc'],
        ['limit=0'],
        ['limit=-5'],
        ['limit=51'],
        ['limit=1.5']
    ])('returns 400 for invalid pagination parameter: %s', async (query) => {
        const response = await request(app).get(`/api/trips?${query}`);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });
});