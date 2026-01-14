
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, MapPin, User, History, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { useState, useEffect } from 'react';

export function Navbar() {
    const pathname = usePathname();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        // Helper to load user
        const loadUser = () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            } else {
                setUser(null);
            }
        };

        loadUser();

        // Listen for custom event from Login/Logout actions
        window.addEventListener('auth-change', loadUser);
        return () => window.removeEventListener('auth-change', loadUser);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('auth-change'));
        setUser(null);
        window.location.href = '/login';
    };

    if (pathname === '/login' || pathname === '/register') return null;

    return (
        <nav className="bg-black text-white border-b border-zinc-800 sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                    UniRide
                </Link>

                <div className="flex items-center gap-6">
                    {user ? (
                        <>
                            <span className="text-sm text-zinc-400 hidden md:inline">
                                Welcome, <span className="text-white font-medium">{user.name}</span>
                            </span>
                            {user.role === 'driver' && (
                                <Link href="/rides/create">
                                    <Button size="sm" variant="secondary" className="bg-white text-black hover:bg-zinc-200 border-none">
                                        Post a Ride
                                    </Button>
                                </Link>
                            )}
                            <Link href="/dashboard">
                                <Button size="sm" variant="ghost" className="text-zinc-300 hover:text-white hover:bg-zinc-900">
                                    Dashboard
                                </Button>
                            </Link>
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={handleLogout}
                                className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400 border border-red-500/20"
                            >
                                Logout
                            </Button>
                        </>
                    ) : (
                        <Link href="/login">
                            <Button className="bg-white text-black hover:bg-zinc-200 border-none font-medium">
                                Get Started
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
