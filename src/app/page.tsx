
'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, MapPin } from 'lucide-react';
import Link from 'next/link';

// Dynamic import for Map to avoid SSR errors
const Map = dynamic(() => import('@/components/Map'), { ssr: false, loading: () => <p>Loading Map...</p> });

export default function Home() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [mapCenter, setMapCenter] = useState<[number, number]>([51.505, -0.09]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          setMapCenter([latitude, longitude]);
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  }, []);

  useEffect(() => {
    const fetchInitialRides = async () => {
      try {
        const res = await fetch('/api/rides');
        if (res.ok) {
          const data = await res.json();
          setRides(data);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchInitialRides();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      if (date) params.set('date', date);

      const res = await fetch(`/api/rides?${params.toString()}`);
      const data = await res.json();
      setRides(data);
    } catch (error) {
      console.error('Failed to search rides', error);
    } finally {
      setLoading(false);
    }
  };

  const [selectedRide, setSelectedRide] = useState<any>(null);

  const handleRideClick = (ride: any) => {
    setSelectedRide(ride);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm mb-8">
        <h1 className="text-2xl font-bold mb-4">Find a Ride</h1>
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium">From</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                className="pl-9"
                placeholder="Departure"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">To</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                className="pl-9"
                placeholder="Destination"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Date</label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loading} size="lg" className="w-full bg-white text-black hover:bg-zinc-200 font-medium">
            <Search className="mr-2 h-4 w-4" />
            {loading ? 'Searching...' : 'Search Rides'}
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[600px]">
        <div className="lg:col-span-1 border border-zinc-800 rounded-xl shadow-sm bg-zinc-900 overflow-hidden flex flex-col max-h-[600px]">
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/50">
            <h2 className="font-semibold text-lg text-white">Available Rides ({rides.length})</h2>
          </div>
          <div className="overflow-y-auto p-4 space-y-4 flex-1">
            {rides.length === 0 ? (
              <div className="text-center p-8 bg-zinc-900 rounded-lg border border-dashed border-zinc-700">
                <p className="text-zinc-400">No rides found. Try different filters.</p>
              </div>
            ) : (
              rides.map((ride) => (
                <div key={ride._id} className={`p-4 rounded-lg shadow-sm border transition-all duration-200 cursor-pointer ${selectedRide?._id === ride._id ? 'border-white bg-zinc-800 ring-1 ring-white' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'}`}
                  onClick={() => handleRideClick(ride)}>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-lg text-white font-sans">{ride.startLocation.name} → {ride.endLocation.name}</h3>
                      <p className="text-sm text-zinc-400 font-medium">{new Date(ride.date).toLocaleDateString()} at {ride.time}</p>
                    </div>
                    <span className="bg-zinc-800 text-zinc-300 text-xs font-semibold px-3 py-1 rounded-full border border-zinc-700">{ride.availableSeats} seats</span>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center text-xs font-bold text-zinc-300 border border-zinc-700">
                        {ride.driverId?.name?.charAt(0) || 'D'}
                      </div>
                      <span className="text-sm text-zinc-400 font-medium">
                        {currentUser?.id === ride.driverId?._id ? 'You' : (ride.driverId?.name || 'Driver')}
                      </span>
                    </div>
                    {currentUser?.id === ride.driverId?._id ? (
                      <Button size="sm" variant="ghost" disabled className="text-zinc-500">
                        My Ride
                      </Button>
                    ) : (
                      <Link href={`/rides/${ride._id}`}>
                        <Button size="sm" className="bg-white text-black hover:bg-zinc-200 font-medium">
                          View Details
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-inner h-full min-h-[400px]">
          <Map
            pos={mapCenter}
            zoom={12}
            userLocation={userLocation}
            selectedRoute={selectedRide ? {
              start: [selectedRide.startLocation.lat, selectedRide.startLocation.lng],
              end: [selectedRide.endLocation.lat, selectedRide.endLocation.lng]
            } : null}
            markers={rides.map(r => ({
              id: r._id,
              lat: r.startLocation.lat,
              lng: r.startLocation.lng,
              title: `${r.startLocation.name} -> ${r.endLocation.name}`
            }))}
          />
        </div>
      </div>
    </div>
  );
}
