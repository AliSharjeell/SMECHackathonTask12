
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Car, User, Clock, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [driverRides, setDriverRides] = useState<any[]>([]);
    const [passengerBookings, setPassengerBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (!storedUser.id) {
            router.push('/login');
            return;
        }
        setUser(storedUser);

        const fetchData = async () => {
            try {
                // Fetch based on role
                if (storedUser.role === 'driver') {
                    const res = await fetch(`/api/rides?driverId=${storedUser.id}`);
                    const data = await res.json();
                    setDriverRides(data);
                } else {
                    const res = await fetch(`/api/bookings?passengerId=${storedUser.id}`);
                    const data = await res.json();
                    setPassengerBookings(data);
                }
            } catch (error) {
                console.error('Failed to fetch history', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [router]);

    const handleDelete = async (rideId: string) => {
        if (!confirm('Are you sure you want to delete this ride? This action cannot be undone.')) return;

        try {
            const res = await fetch(`/api/rides/${rideId}?driverId=${user.id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                // Remove from local state
                setDriverRides(prev => prev.filter(r => r._id !== rideId));
            } else {
                const data = await res.json();
                alert(data.message || 'Failed to delete ride');
            }
        } catch (error) {
            console.error('Error deleting ride:', error);
            alert('An error occurred');
        }
    };

    if (!user) return null;

    const list = user.role === 'driver' ? driverRides : passengerBookings;

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-2 text-white">{user.role === 'driver' ? 'Driver Dashboard' : 'My Trips'}</h1>
            <p className="text-zinc-400 mb-8">Manage your rides and history</p>

            {loading ? (
                <div className="text-zinc-400">Loading history...</div>
            ) : (
                <div className="space-y-4">
                    {list.length === 0 ? (
                        <div className="text-center p-12 bg-zinc-900 border border-zinc-800 border-dashed rounded-xl">
                            <p className="text-zinc-500 text-lg">No history found.</p>
                            {user.role === 'driver' && (
                                <Link href="/rides/create">
                                    <Button className="mt-4 bg-white text-black hover:bg-zinc-200">Post your first ride</Button>
                                </Link>
                            )}
                            {user.role === 'passenger' && (
                                <Link href="/">
                                    <Button className="mt-4 bg-white text-black hover:bg-zinc-200">Find a ride</Button>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {list.map((item: any) => (
                                <div key={item._id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                                    <div className="flex-1">
                                        {user.role === 'passenger' ? (
                                            <>
                                                <h3 className="font-semibold text-lg text-white mb-1">
                                                    {item.rideId?.startLocation?.name} → {item.rideId?.endLocation?.name}
                                                </h3>
                                                <div className="flex gap-4 text-sm text-zinc-400">
                                                    <span>{new Date(item.rideId?.date).toLocaleDateString()}</span>
                                                    <span>•</span>
                                                    <span>{item.rideId?.time}</span>
                                                    <span>•</span>
                                                    <span className="text-zinc-300 font-medium">Driver: {item.rideId?.driverId?.name}</span>
                                                </div>
                                                <div className="mt-2 text-xs text-zinc-500">
                                                    Booked {item.seatsBooked} seat(s) on: {new Date(item.createdAt).toLocaleDateString()}
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <h3 className="font-semibold text-lg text-white mb-1">
                                                    {item.startLocation?.name} → {item.endLocation?.name}
                                                </h3>
                                                <div className="flex gap-4 text-sm text-zinc-400">
                                                    <span>{new Date(item.date).toLocaleDateString()}</span>
                                                    <span>•</span>
                                                    <span>{item.time}</span>
                                                    <span>•</span>
                                                    <span className={item.availableSeats > 0 ? "text-green-400" : "text-red-400"}>
                                                        {item.availableSeats} seats left
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="px-3 py-1 bg-zinc-800 rounded-full text-xs font-medium text-zinc-300 border border-zinc-700">
                                            {user.role === 'passenger' ? 'Confirmed' : 'Active'}
                                        </span>
                                        <Link href={`/rides/${user.role === 'passenger' ? item.rideId?._id : item._id}`}>
                                            <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 hover:border-zinc-600">
                                                View Details
                                            </Button>
                                        </Link>
                                        {user.role === 'driver' && (
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => handleDelete(item._id)}
                                                className="bg-red-900/30 text-red-500 hover:bg-red-900/50 border border-red-900/50"
                                            >
                                                Delete
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                </div >
            )}
        </div >
    );
}
