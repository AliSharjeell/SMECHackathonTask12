
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Ride from '@/models/Ride';
import User from '@/models/User';

// GET: Search Rides
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const from = searchParams.get('from');
        const to = searchParams.get('to');
        const date = searchParams.get('date');
        const driverId = searchParams.get('driverId');

        await connectToDatabase();

        const query: any = {
            // status: 'upcoming', // removed default status to allow seeing history
        };

        // Auto-filter by upcoming if searching (passenger flow), but allow driver history to see all
        if (!driverId) {
            query.status = 'upcoming';
            query.availableSeats = { $gt: 0 };
        }

        if (driverId) {
            query.driverId = driverId;
        }

        if (from) {
            // Case-insensitive regex match for location name
            query['startLocation.name'] = { $regex: from, $options: 'i' };
        }
        if (to) {
            query['endLocation.name'] = { $regex: to, $options: 'i' };
        }
        if (date) {
            query.date = date;
        }

        const rides = await Ride.find(query)
            .populate('driverId', 'name email') // Populate driver info
            .sort({ date: 1, time: 1 }); // Sort by date/time ascending

        return NextResponse.json(rides, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            { message: error.message || 'Something went wrong' },
            { status: 500 }
        );
    }
}

// POST: Create a Ride
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { driverId, startLocation, endLocation, date, time, totalSeats } = body;

        await connectToDatabase();

        // 1. Validate Driver
        const driver = await User.findById(driverId);
        if (!driver || driver.role !== 'driver') {
            return NextResponse.json(
                { message: 'Only drivers can create rides' },
                { status: 403 }
            );
        }

        // 2. Validate Date/Time (Simple check)
        const rideDateTime = new Date(`${date}T${time}`);
        if (rideDateTime < new Date()) {
            return NextResponse.json(
                { message: 'Cannot schedule rides in the past' },
                { status: 400 }
            );
        }

        // 3. Create Ride
        const newRide = await Ride.create({
            driverId,
            startLocation,
            endLocation,
            date,
            time,
            totalSeats,
            availableSeats: totalSeats,
            status: 'upcoming',
        });

        return NextResponse.json(
            { message: 'Ride created successfully', ride: newRide },
            { status: 201 }
        );
    } catch (error: any) {
        return NextResponse.json(
            { message: error.message || 'Failed to create ride' },
            { status: 500 }
        );
    }
}
