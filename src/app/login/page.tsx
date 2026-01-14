
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Car } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email');
        const password = formData.get('password');

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message);
            }

            // Simple localStorage auth for demo
            localStorage.setItem('user', JSON.stringify(data.user));
            window.dispatchEvent(new Event('auth-change')); // Notify Navbar
            router.push('/');
            router.refresh();

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-black">
            <div className="max-w-md w-full space-y-8 bg-zinc-900 p-8 rounded-xl border border-zinc-800">
                <div className="text-center">
                    <Car className="mx-auto h-12 w-12 text-white" />
                    <h2 className="mt-6 text-3xl font-extrabold text-white">
                        Welcome back
                    </h2>
                    <p className="mt-2 text-sm text-zinc-400">
                        Sign in to book rides or offer seats
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4 rounded-md shadow-sm">
                        <Input
                            name="email"
                            type="email"
                            required
                            placeholder="University Email address"
                            className="bg-zinc-950 border-zinc-700 text-white placeholder:text-zinc-500"
                        />
                        <Input
                            name="password"
                            type="password"
                            required
                            placeholder="Password"
                            className="bg-zinc-950 border-zinc-700 text-white placeholder:text-zinc-500"
                        />
                    </div>

                    {error && (
                        <div className="text-sm text-red-500 text-center bg-red-900/20 p-2 rounded border border-red-900/50">
                            {error}
                        </div>
                    )}

                    <div>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-black hover:bg-zinc-200 font-medium"
                        >
                            {loading ? 'Signing in...' : 'Sign in'}
                        </Button>
                    </div>

                    <div className="text-center text-sm">
                        <Link href="/register" className="font-medium text-white hover:underline">
                            Don't have an account? Sign up
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
