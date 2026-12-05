import {
    getTripById as findTripById,
    getAllTrips as findAllTrips,
} from '../models/trips.js';

export async function getTripById(req, res) {
    try {
        const { id } = req.params;

        const trip = await findTripById(id);

        if (!trip) {
            return res.status(404).json({ error: 'Trip not found' });
        }

        return res.status(200).json(trip);
    } catch (error) {
        console.error('Error fetching trip:', error);
        return res.status(500).json({ error: 'Failed to fetch trip' });
    }
}

export async function getAllTrips(req, res) {
    try {
        const page = req.query.page === undefined
            ? 1
            : Number(req.query.page);

        const limit = req.query.limit === undefined
            ? 10
            : Number(req.query.limit);

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                error: 'Invalid pagination parameters. Page must be a positive integer and limit must be between 1 and 50.'
            });
        }

        const result = await findAllTrips({ page, limit });

        return res.status(200).json(result);
    } catch (error) {
        console.error('Error fetching trips:', error);
        return res.status(500).json({ error: 'Failed to fetch trips' });
    }
}

export async function tripDetailsPage(req, res, next) {
    try {
        const { tripId } = req.params;

        const details = await findTripById(tripId);

        if (!details) {
            const error = new Error('Trip not found');
            error.status = 404;
            return next(error);
        }

        return res.render('trips/details', {
            title: 'Trip Details',
            details
        });
    } catch (error) {
        return next(error);
    }
}

export function listTripsPage(req, res) {
    return res.render('trips/list', {
        title: 'Scenic Train Trips'
    });
}