import Trip from './schemas/trips.js';

export async function getTripById(id) {
    return Trip.findOne({ id }).lean();
}

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getAllTrips({
    page = 1,
    limit = 10,
    region,
    season,
    search
} = {}) {
    const skip = (page - 1) * limit;

    const filters = {};

    if (region) {
        filters.region = region;
    }

    if (season) {
        filters.bestSeason = season;
    }

    if (search) {
        const searchRegex = new RegExp(escapeRegex(search), 'i');

        filters.$or = [
            { name: searchRegex },
            { description: searchRegex }
        ];
    }

    const [trips, totalItems] = await Promise.all([
        Trip.find(filters)
            .sort({ id: 1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Trip.countDocuments(filters)
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
        data: trips,
        pagination: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1 && totalPages > 0
        }
    };
}

export async function createTrip(tripData) {
    return Trip.create(tripData);
}

export async function updateTrip(id, tripData) {
    return Trip.findOneAndUpdate(
        { id },
        { $set: tripData },
        {
            returnDocument: 'after',
            runValidators: true
        }
    ).lean();
}

export async function deleteTrip(id) {
    return Trip.findOneAndDelete({ id }).lean();
}
