
'use client';

import dynamic from 'next/dynamic';
import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { MapPin, Calendar, Clock, User, CheckCircle } from 'lucide-react';

const Map = dynamic(() => import('@/components/Map'), { ssr: false, loading: () => <p>Loading Map...</p> });

type Props = {
    params: Promise<{ id: string }>;
};

export default function RideDetailsPage(props: Props) {
    const params = use(props.params);
    const router = useRouter();
    const [ride, setRide] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [seats, setSeats] = useState(1);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (storedUser.id) setUser(storedUser);
    }, []);

    useEffect(() => {
        const fetchRide = async () => {
            try {
                const res = await fetch(`/api/rides/${params.id}`);
                if (!res.ok) throw new Error('Ride not found');
                const data = await res.json();
                setRide(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchRide();
        const interval = setInterval(fetchRide, 5000);
        return () => clearInterval(interval);
    }, [params.id]);

    const handleBook = async () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (!user.id) {
            router.push('/login');
            return;
        }

        setBooking(true);
        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rideId: ride._id,
                    passengerId: user.id,
                    seatsBooked: seats
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            alert('Booking Successful!');
            router.push('/dashboard');
        } catch (error: any) {
            alert(error.message);
        } finally {
            setBooking(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading ride details...</div>;
    if (!ride) return <div className="p-8 text-center">Ride not found</div>;

    if (loading) return <div className="p-8 text-center text-zinc-300">Loading ride details...</div>;
    if (!ride) return <div className="p-8 text-center text-zinc-300">Ride not found</div>;

    const markers = [
        { id: 'start', lat: ride.startLocation.lat, lng: ride.startLocation.lng, title: 'Start' },
        { id: 'end', lat: ride.endLocation.lat, lng: ride.endLocation.lng, title: 'End' }
    ];

    const isDriver = user?.id === ride.driverId?._id;

    const seatsAvailable = ride.availableSeats;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold mb-2 text-white">Ride Details</h1>
                            <div className="flex items-center gap-2 text-zinc-400">
                                <span className="px-2 py-1 bg-zinc-800 rounded text-xs font-mono text-zinc-300">ID: {ride._id}</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-zinc-950/50 rounded-lg border border-zinc-800">
                                <span className="text-zinc-400">Date</span>
                                <span className="font-semibold text-white">{new Date(ride.date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-zinc-950/50 rounded-lg border border-zinc-800">
                                <span className="text-zinc-400">Time</span>
                                <span className="font-semibold text-white">{ride.time}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-zinc-950/50 rounded-lg border border-zinc-800">
                                <span className="text-zinc-400">Driver</span>
                                <span className="font-semibold text-white">{ride.driverId?.name || 'Unknown'}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-zinc-950/50 rounded-lg border border-zinc-800">
                                <span className="text-zinc-400">Route</span>
                                <span className="font-semibold text-white text-right">
                                    {ride.startLocation.name} <br />
                                    ↓ <br />
                                    {ride.endLocation.name}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 p-4 bg-zinc-950/30 rounded-lg border border-zinc-800">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex items-baseline gap-2">
                                    <p className="text-4xl font-bold text-white">{seatsAvailable}</p>
                                    <p className="text-base text-zinc-400">seats available</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-zinc-500">of {ride.totalSeats} capacity</p>
                                </div>
                            </div>

                            <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-500 ${seatsAvailable === 0 ? 'bg-red-500' : 'bg-green-500'}`}
                                    style={{ width: `${(seatsAvailable / ride.totalSeats) * 100}%` }}
                                />
                            </div>
                        </div>

                        <div className="mt-8 space-y-4">
                            {!user ? (
                                <Link href="/login">
                                    <Button className="w-full bg-white text-black hover:bg-zinc-200">Login to Book</Button>
                                </Link>
                            ) : isDriver ? (
                                <div className="space-y-4">
                                    <Button disabled className="w-full bg-zinc-800 text-zinc-400 border border-zinc-700">You are the driver</Button>
                                    <Button
                                        variant="destructive"
                                        className="w-full bg-red-900/30 text-red-500 hover:bg-red-900/50 border border-red-900/50"
                                        onClick={async () => {
                                            if (!confirm('Are you sure you want to delete this ride? This action cannot be undone.')) return;
                                            try {
                                                const res = await fetch(`/api/rides/${ride._id}?driverId=${user.id}`, { method: 'DELETE' });
                                                if (res.ok) {
                                                    alert('Ride deleted successfully');
                                                    router.push('/dashboard');
                                                } else {
                                                    const data = await res.json();
                                                    alert(data.message || 'Failed to delete ride');
                                                }
                                            } catch (error) {
                                                console.error('Error deleting ride:', error);
                                                alert('An error occurred');
                                            }
                                        }}
                                    >
                                        Delete Ride
                                    </Button>
                                </div>
                            ) : seatsAvailable === 0 ? (
                                <Button disabled variant="destructive" className="w-full bg-red-900/20 text-red-500 border border-red-900/50">Full</Button>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-medium text-zinc-300">Seats to Book:</label>
                                        <Input
                                            type="number"
                                            min="1"
                                            max={seatsAvailable}
                                            value={seats}
                                            onChange={(e) => setSeats(Number(e.target.value))}
                                            className="w-24 text-right bg-zinc-950 border-zinc-800 text-white"
                                        />
                                    </div>
                                    <Button
                                        onClick={handleBook}
                                        disabled={booking}
                                        className="w-full bg-white text-black hover:bg-zinc-200"
                                    >
                                        {booking ? 'Booking...' : 'Confirm Booking'}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="h-[400px] lg:h-auto bg-zinc-900 rounded-xl overflow-hidden shadow-inner border border-zinc-800">
                    <Map
                        pos={[ride.startLocation.lat, ride.startLocation.lng]}
                        zoom={12}
                        markers={[
                            { id: 'start', lat: ride.startLocation.lat, lng: ride.startLocation.lng, title: 'Start' },
                            { id: 'end', lat: ride.endLocation.lat, lng: ride.endLocation.lng, title: 'End' }
                        ]}
                        selectedRoute={{
                            start: [ride.startLocation.lat, ride.startLocation.lng],
                            end: [ride.endLocation.lat, ride.endLocation.lng]
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
