
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string; // Optional if using basic auth, but we'll store hashed
    role: 'driver' | 'passenger';
    createdAt: Date;
}

const UserSchema: Schema<IUser> = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide a name'],
        },
        email: {
            type: String,
            required: [true, 'Please provide an email'],
            unique: true,
            match: [/.*@university\.edu$/, 'Please use a valid @university.edu email'],
        },
        password: {
            type: String,
            required: [true, 'Please provide a password'],
        },
        role: {
            type: String,
            enum: ['driver', 'passenger'],
            default: 'passenger',
        },
    },
    { timestamps: true }
);

// Prevent overwriting model during hot reload
const User: Model<IUser> =
    mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
