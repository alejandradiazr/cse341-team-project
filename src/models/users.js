import './schemas/roles.js';
import User from './schemas/users.js';

export async function createUser(userData) {
    return User.create(userData);
}

export async function findUserByEmail(email) {
    return User.findOne({
        email: email.toLowerCase()
    })
        .select('+passwordHash')
        .populate('role')
        .lean();
}

export async function findUserByUsername(username) {
    return User.findOne({
        username: username.toLowerCase()
    })
        .populate('role')
        .lean();
}

export async function getUserById(id) {
    return User.findById(id)
        .populate('role')
        .lean();
}