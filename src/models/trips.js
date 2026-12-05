import Trip from './schemas/trips.js';

export async function getTripById(id) {
    return Trip.findOne({ id }).lean();
}

export async function getAllTrips({ page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;

    const [trips, totalItems] = await Promise.all([
        Trip.find({})
            .sort({ id: 1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Trip.countDocuments({})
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