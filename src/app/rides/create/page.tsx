
'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin } from 'lucide-react';

// Dynamic import for Map
const Map = dynamic(() => import('@/components/Map'), { ssr: false, loading: () => <p>Loading Map...</p> });

export default function CreateRidePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [selecting, setSelecting] = useState<'start' | 'end' | null>('start');
    const [mapCenter, setMapCenter] = useState<[number, number]>([51.505, -0.09]);

    const [formData, setFormData] = useState({
        startName: '',
        startLat: 0,
        startLng: 0,
        endName: '',
        endLat: 0,
        endLng: 0,
        date: '',
        time: '',
        totalSeats: 4
    });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (!user.id || user.role !== 'driver') {
            alert('Drivers only area');
            router.push('/');
        }

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setMapCenter([position.coords.latitude, position.coords.longitude]);
                },
                (err) => console.log(err)
            );
        }
    }, [router]);

    const handleMapClick = (lat: number, lng: number) => {
        if (selecting === 'start') {
            setFormData(prev => ({ ...prev, startLat: lat, startLng: lng, startName: `Loc: ${lat.toFixed(4)}, ${lng.toFixed(4)}` }));
            setSelecting('end');
        } else if (selecting === 'end') {
            setFormData(prev => ({ ...prev, endLat: lat, endLng: lng, endName: `Loc: ${lat.toFixed(4)}, ${lng.toFixed(4)}` }));
            setSelecting(null);
        }
    };

    const markers = [];
    if (formData.startLat) markers.push({ id: 'start', lat: formData.startLat, lng: formData.startLng, title: 'Start' });
    if (formData.endLat) markers.push({ id: 'end', lat: formData.endLat, lng: formData.endLng, title: 'End' });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const res = await fetch('/api/rides', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    driverId: user.id,
                    startLocation: { name: formData.startName, lat: formData.startLat, lng: formData.startLng },
                    endLocation: { name: formData.endName, lat: formData.endLat, lng: formData.endLng },
                    date: formData.date,
                    time: formData.time,
                    totalSeats: Number(formData.totalSeats)
                })
            });

            if (!res.ok) throw new Error('Failed to create ride');

            router.push('/');
        } catch (error) {
            alert('Error creating ride');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-6 text-white">Post a New Ride</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <form onSubmit={handleSubmit} className="space-y-6 bg-zinc-900 border border-zinc-800 p-6 rounded-xl shadow-sm h-fit">
                    <div className="space-y-4">
                        <div className="p-4 border border-zinc-700/50 rounded-lg bg-zinc-950/30">
                            <h3 className="font-semibold mb-2 text-white">1. Route Location</h3>
                            <p className="text-sm text-zinc-400 mb-2">Click on the map to set Start then End points.</p>
                            <div className="flex gap-2 mb-2">
                                <Button type="button" size="sm" variant={selecting === 'start' ? 'secondary' : 'outline'} onClick={() => setSelecting('start')} className={selecting === 'start' ? 'bg-white text-black hover:bg-zinc-200' : 'bg-transparent text-zinc-300 border-zinc-700 hover:bg-zinc-800'}>
                                    Set Start
                                </Button>
                                <Button type="button" size="sm" variant={selecting === 'end' ? 'secondary' : 'outline'} onClick={() => setSelecting('end')} className={selecting === 'end' ? 'bg-white text-black hover:bg-zinc-200' : 'bg-transparent text-zinc-300 border-zinc-700 hover:bg-zinc-800'}>
                                    Set End
                                </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Input value={formData.startName} onChange={e => setFormData({ ...formData, startName: e.target.value })} placeholder="Start Name" required className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600" />
                                <Input value={formData.endName} onChange={e => setFormData({ ...formData, endName: e.target.value })} placeholder="End Name" required className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-zinc-300">Date</label>
                                <Input type="date" required value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="bg-zinc-950 border-zinc-800 text-white" />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-zinc-300">Time</label>
                                <Input type="time" required value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })} className="bg-zinc-950 border-zinc-800 text-white" />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-zinc-300">Total Seats</label>
                            <Input type="number" min="1" max="8" required value={formData.totalSeats} onChange={e => setFormData({ ...formData, totalSeats: Number(e.target.value) })} className="bg-zinc-950 border-zinc-800 text-white" />
                        </div>
                    </div>

                    <Button type="submit" disabled={loading} className="w-full bg-white text-black hover:bg-zinc-200">
                        {loading ? 'Posting...' : 'Post Ride'}
                    </Button>
                </form>

                <div className="h-[500px] bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-inner sticky top-4">
                    <Map
                        pos={mapCenter}
                        zoom={12}
                        userLocation={mapCenter}
                        markers={markers}
                        onMapClick={handleMapClick}
                    />
                </div>
            </div>
        </div>
    );
}
