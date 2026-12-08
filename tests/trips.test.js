import { describe, expect, test } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import app from '../app.js';
import { createUser } from '../src/models/users.js';
import { getRoleByName } from '../src/models/roles.js';
import { getTripById } from '../src/models/trips.js';

async function createAuthenticatedAgent(roleName) {
    const role = await getRoleByName(roleName);
    const password = 'TestPassword123!';
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await createUser({
        displayName: `Test ${roleName}`,
        username: `${roleName}-trips-test`,
        email: `${roleName}-trips-test@example.com`,
        passwordHash,
        role: role._id
    });

    const agent = request.agent(app);

    const loginResponse = await agent
        .post('/login')
        .send({
            email: user.email,
            password
        });

    expect(loginResponse.status).toBe(302);

    return agent;
}

describe('GET /api/trips/:id', () => {
    test('returns a trip when a valid ID is provided', async () => {
        const response = await request(app).get('/api/trips/sakura-valley');

        expect(response.status).toBe(200);
        expect(response.body.id).toBe('sakura-valley');
        expect(response.body.name).toBe('Sakura Valley Limited');
        expect(response.body.region).toBe('kansai');
        expect(response.body.startStation).toBe('osaka');
        expect(response.body.endStation).toBe('wakayama');
    });

    test('returns 404 when the trip does not exist', async () => {
        const response = await request(app).get('/api/trips/nonexistent-trip');

        expect(response.status).toBe(404);
        expect(response.body).toEqual({
            error: 'Trip not found'
        });
    });
});

describe('Trips API write operation authorization', () => {
    const writeRequests = [
        {
            method: 'post',
            url: '/api/trips'
        },
        {
            method: 'put',
            url: '/api/trips/sakura-valley'
        },
        {
            method: 'delete',
            url: '/api/trips/sakura-valley'
        }
    ];

    test.each(writeRequests)(
        '$method $url returns 401 for unauthenticated users',
        async ({ method, url }) => {
            const response = await request(app)[method](url);

            expect(response.status).toBe(401);
            expect(response.body.error).toBe('Authentication required.');
        }
    );

    test.each(writeRequests)(
        '$method $url returns 403 for authenticated customers',
        async ({ method, url }) => {
            const customer = await createAuthenticatedAgent('customer');

            const response = await customer[method](url);

            expect(response.status).toBe(403);
            expect(response.body.error).toBe(
                'You do not have permission to access this resource.'
            );
        }
    );
});

describe('Trips API write operations for administrators', () => {
    test('admin can create a trip and verify it in the database', async () => {
        const admin = await createAuthenticatedAgent('admin');

        const newTrip = {
            id: 'test-japan-express',
            name: 'Japan Express',
            description: 'A scenic train journey through Japan.',
            region: 'central',
            startStation: 'nagoya',
            endStation: 'toyama',
            duration: '3 hours',
            distance: 150,
            highlights: ['Mountain views', 'Traditional villages'],
            bestSeason: 'autumn',
            operatingMonths: [9, 10, 11],
            imageUrl: '/images/routes/japan-express.png'
        };

        const response = await admin
            .post('/api/trips')
            .send(newTrip);

        expect(response.status).toBe(201);
        expect(response.body.id).toBe(newTrip.id);
        expect(response.body.name).toBe(newTrip.name);

        const savedTrip = await getTripById(newTrip.id);

        expect(savedTrip).not.toBeNull();
        expect(savedTrip.name).toBe(newTrip.name);
        expect(savedTrip.distance).toBe(150);
    });

    test('admin can update a trip and verify the database changes', async () => {
        const admin = await createAuthenticatedAgent('admin');

        const response = await admin
            .put('/api/trips/sakura-valley')
            .send({
                name: 'Sakura Valley Updated',
                distance: 70
            });

        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Sakura Valley Updated');
        expect(response.body.distance).toBe(70);

        const updatedTrip = await getTripById('sakura-valley');

        expect(updatedTrip).not.toBeNull();
        expect(updatedTrip.name).toBe('Sakura Valley Updated');
        expect(updatedTrip.distance).toBe(70);
    });

    test('admin can delete a trip and verify it no longer exists', async () => {
        const admin = await createAuthenticatedAgent('admin');

        const response = await admin
            .delete('/api/trips/sakura-valley');

        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            'Trip deleted successfully.'
        );

        const deletedTrip = await getTripById('sakura-valley');

        expect(deletedTrip).toBeNull();
    });

    test('admin receives 404 when updating a nonexistent trip', async () => {
        const admin = await createAuthenticatedAgent('admin');

        const response = await admin
            .put('/api/trips/nonexistent-trip')
            .send({
                name: 'Updated Trip'
            });

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Trip not found');
    });

    test('admin receives 404 when deleting a nonexistent trip', async () => {
        const admin = await createAuthenticatedAgent('admin');

        const response = await admin
            .delete('/api/trips/nonexistent-trip');

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Trip not found');
    });
});