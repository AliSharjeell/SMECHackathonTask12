
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRide extends Document {
    driverId: mongoose.Schema.Types.ObjectId;
    startLocation: {
        name: string;
        lat: number;
        lng: number;
    };
    endLocation: {
        name: string;
        lat: number;
        lng: number;
    };
    date: string; // YYYY-MM-DD
    time: string; // HH:mm
    totalSeats: number;
    availableSeats: number;
    status: 'upcoming' | 'full' | 'completed' | 'cancelled';
    createdAt: Date;
}

const RideSchema: Schema<IRide> = new Schema(
    {
        driverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        startLocation: {
            name: { type: String, required: true },
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
        },
        endLocation: {
            name: { type: String, required: true },
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
        },
        date: {
            type: String,
            required: true,
        },
        time: {
            type: String,
            required: true,
        },
        totalSeats: {
            type: Number,
            required: true,
            min: [1, 'Total seats must be at least 1'],
        },
        availableSeats: {
            type: Number,
            required: true,
            validate: {
                validator: function (this: IRide, v: number) {
                    return v <= this.totalSeats;
                },
                message: 'Available seats cannot exceed total seats',
            },
        },
        status: {
            type: String,
            enum: ['upcoming', 'full', 'completed', 'cancelled'],
            default: 'upcoming',
        },
    },
    { timestamps: true }
);

const Ride: Model<IRide> =
    mongoose.models.Ride || mongoose.model<IRide>('Ride', RideSchema);

export default Ride;
