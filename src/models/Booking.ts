
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBooking extends Document {
    rideId: mongoose.Schema.Types.ObjectId;
    passengerId: mongoose.Schema.Types.ObjectId;
    seatsBooked: number;
    status: 'booked' | 'cancelled' | 'completed';
    createdAt: Date;
}

const BookingSchema: Schema<IBooking> = new Schema(
    {
        rideId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Ride',
            required: true,
        },
        passengerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        seatsBooked: {
            type: Number,
            required: true,
            min: 1,
        },
        status: {
            type: String,
            enum: ['booked', 'cancelled', 'completed'],
            default: 'booked',
        },
    },
    { timestamps: true }
);

// Prevent duplicate bookings for the same ride by the same passenger
BookingSchema.index({ rideId: 1, passengerId: 1 }, { unique: true });

const Booking: Model<IBooking> =
    mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);

export default Booking;
