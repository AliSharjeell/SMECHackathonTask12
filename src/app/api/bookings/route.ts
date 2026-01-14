
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/db';
import Booking from '@/models/Booking';
import Ride from '@/models/Ride';

// GET: My Bookings (Passenger History)
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const passengerId = searchParams.get('passengerId');

        if (!passengerId) {
            return NextResponse.json(
                { message: 'Passenger ID required' },
                { status: 400 }
            );
        }

        await connectToDatabase();

        const bookings = await Booking.find({ passengerId })
            .populate({
                path: 'rideId',
                populate: { path: 'driverId', select: 'name email' } // Nested populate to get driver info
            })
            .sort({ createdAt: -1 });

        return NextResponse.json(bookings, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            { message: error.message || 'Failed to fetch bookings' },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const { rideId, passengerId, seatsBooked } = await req.json();

        const conn = await connectToDatabase();
        const session = await conn.startSession();

        let result;

        await session.withTransaction(async () => {
            // 1. Fetch Ride with Session
            const ride = await Ride.findById(rideId).session(session);
            if (!ride) {
                throw new Error('Ride not found');
            }

            // 2. Check Availability
            if (ride.availableSeats < seatsBooked) {
                throw new Error('Not enough seats available');
            }

            if (ride.status !== 'upcoming') {
                throw new Error(`Ride is ${ride.status}`);
            }

            // 3. Decrement Seats
            ride.availableSeats -= seatsBooked;
            if (ride.availableSeats === 0) {
                ride.status = 'full';
            }
            await ride.save({ session });

            // 4. Create Booking
            // Check for double booking (handled by unique index too, but good to catch here if possible)
            // Note: Unique index might throw error, needing catch.

            const booking = await Booking.create(
                [
                    {
                        rideId,
                        passengerId,
                        seatsBooked,
                    },
                ],
                { session }
            );

            result = booking[0];
        });

        await session.endSession();

        return NextResponse.json(
            { message: 'Booking successful', booking: result },
            { status: 201 }
        );
    } catch (error: any) {
        if (error.message.includes('E11000') || error.code === 11000) {
            return NextResponse.json(
                { message: 'You have already booked this ride' },
                { status: 400 }
            );
        }
        return NextResponse.json(
            { message: error.message || 'Booking failed' },
            { status: 400 } // Using 400 mainly as it's often a logic error (sold out)
        );
    }
}
