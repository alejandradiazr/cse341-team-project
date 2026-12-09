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

describe('GET /api/trips filters', () => {
    test('filters trips by region', async () => {
        const response = await request(app).get('/api/trips?region=central');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data.every((trip) => trip.region === 'central')).toBe(true);
        expect(response.body.pagination.totalItems).toBe(2);
    });

    test('filters trips by season', async () => {
        const response = await request(app).get('/api/trips?season=autumn');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(3);
        expect(response.body.data.every((trip) => trip.bestSeason === 'autumn')).toBe(true);
        expect(response.body.pagination.totalItems).toBe(3);
    });

    test('combines region and season filters', async () => {
        const response = await request(app).get(
            '/api/trips?region=kansai&season=autumn'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].id).toBe('romantic-gorge');
        expect(response.body.pagination.totalItems).toBe(1);
    });

    test('returns an empty array when no trips match the filters', async () => {
        const response = await request(app).get(
            '/api/trips?region=hokkaido&season=summer'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.pagination.totalItems).toBe(0);
        expect(response.body.pagination.totalPages).toBe(0);
    });

    test('returns filtered results with pagination metadata', async () => {
        const response = await request(app).get(
            '/api/trips?region=kansai&page=1&limit=1'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.pagination).toEqual({
            page: 1,
            limit: 1,
            totalItems: 2,
            totalPages: 2,
            hasNextPage: true,
            hasPreviousPage: false
        });
    });

    test('returns the second page of filtered trips with correct pagination metadata', async () => {
        const response = await request(app).get(
            '/api/trips?region=kansai&page=2&limit=1'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data.every((trip) => trip.region === 'kansai')).toBe(true);
        expect(response.body.pagination).toEqual({
            page: 2,
            limit: 1,
            totalItems: 2,
            totalPages: 2,
            hasNextPage: false,
            hasPreviousPage: true
        });
    });

    test('returns an empty page when filtered pagination exceeds the available results', async () => {
        const response = await request(app).get(
            '/api/trips?region=kansai&page=3&limit=1'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.pagination).toEqual({
            page: 3,
            limit: 1,
            totalItems: 2,
            totalPages: 2,
            hasNextPage: false,
            hasPreviousPage: true
        });
    });
});

describe('GET /api/trips keyword search', () => {
    test('searches trip names without case sensitivity', async () => {
        const response = await request(app).get('/api/trips?search=sakura');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].id).toBe('sakura-valley');
    });

    test('searches trip descriptions', async () => {
        const response = await request(app).get('/api/trips?search=cherry%20blossom');

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].id).toBe('sakura-valley');
    });

    test('combines keyword search with region filter', async () => {
        const response = await request(app).get(
            '/api/trips?region=central&search=alpine'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].id).toBe('alpine-panorama');
        expect(response.body.data[0].region).toBe('central');
    });

    test('returns an empty array when the search has no matches', async () => {
        const response = await request(app).get(
            '/api/trips?search=nonexistent'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
        expect(response.body.pagination.totalItems).toBe(0);
    });

    test('treats regex special characters as literal search text', async () => {
        const response = await request(app).get('/api/trips?search=%5B');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
    });
    test('trims leading and trailing spaces from search terms', async () => {
        const response = await request(app).get(
            '/api/trips?search=%20sakura%20'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(1);
        expect(response.body.data[0].id).toBe('sakura-valley');
    });

    test('returns all trips when the search contains only whitespace', async () => {
        const response = await request(app).get(
            '/api/trips?search=%20%20%20'
        );

        expect(response.status).toBe(200);
        expect(response.body.data).toHaveLength(6);
        expect(response.body.pagination.totalItems).toBe(6);
    });
});

describe('GET /api/trips invalid filters and search', () => {
    test.each([
        'region=invalid',
        'region=Central',
        'season=invalid',
        'season=Spring'
    ])('returns 400 for invalid filter: %s', async (query) => {
        const response = await request(app).get(`/api/trips?${query}`);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });

    test('returns 400 when search exceeds 100 characters', async () => {
        const search = 'a'.repeat(101);
        const response = await request(app).get(
            `/api/trips?search=${search}`
        );

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });
});
