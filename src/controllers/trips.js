import {
    getTripById as findTripById,
    getAllTrips as findAllTrips,
    createTrip as saveTrip,
    updateTrip as modifyTrip,
    deleteTrip as removeTrip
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
        const rawPage = req.query.page;
        const rawLimit = req.query.limit;

        const page = rawPage === undefined ? 1 : Number(rawPage);
        const limit = rawLimit === undefined ? 10 : Number(rawLimit);

        if (
            (rawPage !== undefined && typeof rawPage !== 'string') ||
            (rawLimit !== undefined && typeof rawLimit !== 'string') ||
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

        const { region, season, search } = req.query;

        const validRegions = [
            'central',
            'hokkaido',
            'kansai',
            'northern'
        ];

        const validSeasons = [
            'autumn',
            'spring',
            'summer',
            'winter'
        ];

        if (
            region !== undefined &&
            (typeof region !== 'string' || !validRegions.includes(region))
        ) {
            return res.status(400).json({
                error: 'Invalid region. Choose a valid region.'
            });
        }

        if (
            season !== undefined &&
            (typeof season !== 'string' || !validSeasons.includes(season))
        ) {
            return res.status(400).json({
                error: 'Invalid season. Choose a valid season.'
            });
        }

        if (search !== undefined && typeof search !== 'string') {
            return res.status(400).json({
                error: 'Search must be a text value.'
            });
        }

        const normalizedSearch = search?.trim();

        if (normalizedSearch && normalizedSearch.length > 100) {
            return res.status(400).json({
                error: 'Search must not exceed 100 characters.'
            });
        }

        const result = await findAllTrips({
            page,
            limit,
            region,
            season,
            search: normalizedSearch
        });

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

export async function createTrip(req, res) {
    try {
        const trip = await saveTrip(req.body);

        return res.status(201).json(trip);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                error: 'A trip with this ID already exists.'
            });
        }

        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                error: 'Invalid trip data.'
            });
        }

        console.error('Error creating trip:', error);
        return res.status(500).json({
            error: 'Failed to create trip.'
        });
    }
}

export async function updateTrip(req, res) {
    try {
        const { id } = req.params;

        const trip = await modifyTrip(id, req.body);

        if (!trip) {
            return res.status(404).json({
                error: 'Trip not found'
            });
        }

        return res.status(200).json(trip);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                error: 'A trip with this ID already exists.'
            });
        }

        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                error: 'Invalid trip data.'
            });
        }

        console.error('Error updating trip:', error);
        return res.status(500).json({
            error: 'Failed to update trip.'
        });
    }
}

export async function deleteTrip(req, res) {
    try {
        const { id } = req.params;

        const trip = await removeTrip(id);

        if (!trip) {
            return res.status(404).json({
                error: 'Trip not found'
            });
        }

        return res.status(200).json({
            message: 'Trip deleted successfully.',
            trip
        });
    } catch (error) {
        console.error('Error deleting trip:', error);
        return res.status(500).json({
            error: 'Failed to delete trip.'
        });
    }
}
