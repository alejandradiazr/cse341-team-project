import Role from './schemas/roles.js';

export async function createRole(roleData) {
    return Role.create(roleData);
}

export async function getRoleByName(name) {
    return Role.findOne({ name: name.toLowerCase() }).lean();
}

export async function getAllRoles() {
    return Role.find({})
        .sort({ name: 1 })
        .lean();
}