
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Ride from '@/models/Ride';

type Props = {
    params: Promise<{
        id: string;
    }>;
};

export async function GET(
    req: Request,
    props: Props
) {
    const params = await props.params;
    try {
        const { id } = params;
        await connectToDatabase();

        const ride = await Ride.findById(id).populate('driverId', 'name email');

        if (!ride) {
            return NextResponse.json(
                { message: 'Ride not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(ride, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            { message: error.message || 'Something went wrong' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    req: Request,
    props: Props
) {
    const params = await props.params;
    try {
        const { id } = params;
        const { searchParams } = new URL(req.url);
        const driverId = searchParams.get('driverId');

        await connectToDatabase();

        const ride = await Ride.findById(id);

        if (!ride) {
            return NextResponse.json(
                { message: 'Ride not found' },
                { status: 404 }
            );
        }

        // Optional: Check ownership if driverId is provided
        if (driverId && ride.driverId.toString() !== driverId) {
            return NextResponse.json(
                { message: 'Unauthorized' },
                { status: 403 }
            );
        }

        // Delete the ride
        await Ride.findByIdAndDelete(id);

        // Delete associated bookings (assuming Booking model exists)
        // We need to import Booking first, or if lazy, just ignore. 
        // But better to clean up.
        // Assuming Booking model is default export from models/Booking
        const Booking = (await import('@/models/Booking')).default;
        await Booking.deleteMany({ rideId: id });

        return NextResponse.json({ message: 'Ride deleted successfully' }, { status: 200 });
    } catch (error: any) {
        return NextResponse.json(
            { message: error.message || 'Something went wrong' },
            { status: 500 }
        );
    }
}
