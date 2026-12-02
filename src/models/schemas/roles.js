import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            enum: ['customer', 'admin']
        }
    },
    { versionKey: false }
);

const Role = mongoose.model('Role', roleSchema, 'roles');

export default Role;