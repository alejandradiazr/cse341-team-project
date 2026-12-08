import { Router } from 'express';
import { getAllBookings } from '../controllers/bookings.js';
import {
    getTripById,
    getAllTrips,
    createTrip,
    updateTrip,
    deleteTrip
} from '../controllers/trips.js';
import {
    getSchedulesForTrip,
    getSchedulesForTripAndMonth,
} from '../controllers/schedules.js';

import { requireApiRole } from '../middleware/auth.js';

const router = Router();

/**
 * @swagger
 * /api/trips:
 *   get:
 *     summary: Get paginated and filtered trips
 *     description: Retrieve scenic train trips using server-side pagination, region and season filters, and keyword search.
 *     tags: [Trips]
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: The page number to retrieve.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: The maximum number of trips per page.
 *       - in: query
 *         name: region
 *         required: false
 *         schema:
 *           type: string
 *           enum: [central, hokkaido, kansai, northern]
 *         description: Filter trips by region.
 *       - in: query
 *         name: season
 *         required: false
 *         schema:
 *           type: string
 *           enum: [autumn, spring, summer, winter]
 *         description: Filter trips by best season.
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *           maxLength: 100
 *         description: Search trip names and descriptions using partial, case-insensitive matching.
 *     responses:
 *       200:
 *         description: Paginated and filtered trips retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalItems:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     hasNextPage:
 *                       type: boolean
 *                     hasPreviousPage:
 *                       type: boolean
 *       400:
 *         description: Invalid pagination, region, season, or search parameters.
 *       500:
 *         description: Failed to fetch trips.
 */
router.get('/trips', getAllTrips);
router.post('/trips', requireApiRole('admin'), createTrip);
router.put('/trips/:id', requireApiRole('admin'), updateTrip);
router.delete('/trips/:id', requireApiRole('admin'), deleteTrip);

/**
 * @swagger
 * /api/trips/{id}:
 *   get:
 *     summary: Get a trip by ID
 *     description: Retrieve a specific scenic train trip using its ID.
 *     tags: [Trips]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the trip.
 *     responses:
 *       200:
 *         description: Trip retrieved successfully.
 *       404:
 *         description: Trip not found.
 *       500:
 *         description: Failed to fetch trip.
 */
router.get('/trips/:id', getTripById);

/**
 * @swagger
 * /api/trips/{id}/schedules:
 *   get:
 *     summary: Get schedules for a trip
 *     description: Retrieve active schedules for a trip, optionally filtered by month.
 *     tags: [Schedules]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the trip.
 *       - in: query
 *         name: month
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Optional month filter (1-12).
 *     responses:
 *       200:
 *         description: Schedules retrieved successfully.
 *       400:
 *         description: Invalid month.
 *       404:
 *         description: Trip not found.
 *       500:
 *         description: Failed to fetch schedules.
 */
router.get('/trips/:id/schedules', (req, res, next) => {
    if (req.query.month !== undefined) {
        return getSchedulesForTripAndMonth(req, res, next);
    }

    return getSchedulesForTrip(req, res, next);
});

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Get all bookings
 *     description: Retrieve all bookings stored in the database.
 *     tags: [Bookings]
 *     responses:
 *       200:
 *         description: Bookings retrieved successfully.
 *       500:
 *         description: Failed to fetch bookings.
 */
router.get('/bookings', getAllBookings);

export default router;
