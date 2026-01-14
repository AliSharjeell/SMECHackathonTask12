'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const iconRetinaUrl = '/leaflet/marker-icon-2x.png';
const iconUrl = '/leaflet/marker-icon.png';
const shadowUrl = '/leaflet/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

type MapProps = {
    pos?: [number, number];
    zoom?: number;
    markers?: Array<{
        id: string;
        lat: number;
        lng: number;
        title?: string;
    }>;
};

function RecenterAutomatically({ lat, lng }: { lat: number, lng: number }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo([lat, lng], map.getZoom());
    }, [lat, lng, map]);
    return null;
}

function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
    useMapEvents({
        click: (e) => {
            onClick(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

const UserIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

function RouteFitter({ start, end }: { start: [number, number], end: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        if (start && end) {
            const bounds = L.latLngBounds([start, end]);
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [start, end, map]);
    return null;
}

export default function Map({
    pos = [51.505, -0.09],
    zoom = 13,
    markers = [],
    onMapClick,
    userLocation,
    selectedRoute
}: MapProps & {
    onMapClick?: (lat: number, lng: number) => void,
    userLocation?: [number, number] | null,
    selectedRoute?: { start: [number, number], end: [number, number] } | null
}) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div className="h-full w-full bg-gray-100 flex items-center justify-center">Loading Map...</div>;

    return (
        <div className="h-full w-full relative z-0">
            <MapContainer
                key={`${pos[0]}-${pos[1]}-${zoom}`}
                center={pos}
                zoom={zoom}
                scrollWheelZoom={true}
                className="h-full w-full rounded-lg outline-none"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <RecenterAutomatically lat={pos[0]} lng={pos[1]} />
                {onMapClick && <MapClickHandler onClick={onMapClick} />}

                {userLocation && (
                    <Marker position={userLocation} icon={UserIcon}>
                        <Popup>You are here</Popup>
                    </Marker>
                )}

                {markers.map((marker) => (
                    <Marker key={marker.id} position={[marker.lat, marker.lng]}>
                        {marker.title && <Popup>{marker.title}</Popup>}
                    </Marker>
                ))}

                {selectedRoute && (
                    <>
                        <Polyline
                            positions={[selectedRoute.start, selectedRoute.end]}
                            pathOptions={{ color: 'blue' }}
                        />
                        <RouteFitter start={selectedRoute.start} end={selectedRoute.end} />
                    </>
                )}
            </MapContainer>
        </div>
    );
}
