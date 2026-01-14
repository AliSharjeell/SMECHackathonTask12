
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Car } from 'lucide-react';

export default function RegisterPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const role = formData.get('role');

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message);
            }

            router.push('/login?registered=true');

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
                        Create an account
                    </h2>
                    <p className="mt-2 text-sm text-zinc-400">
                        Join the university ride sharing community
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4 rounded-md shadow-sm">
                        <Input
                            name="name"
                            type="text"
                            required
                            placeholder="Full Name"
                            className="bg-zinc-950 border-zinc-700 text-white placeholder:text-zinc-500"
                        />
                        <Input
                            name="email"
                            type="email"
                            required
                            placeholder="University Email (@university.edu)"
                            className="bg-zinc-950 border-zinc-700 text-white placeholder:text-zinc-500"
                        />
                        <Input
                            name="password"
                            type="password"
                            required
                            placeholder="Password"
                            className="bg-zinc-950 border-zinc-700 text-white placeholder:text-zinc-500"
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <label className="flex items-center justify-center p-3 border border-zinc-700 rounded-lg cursor-pointer bg-zinc-950 text-zinc-300 hover:bg-zinc-900">
                                <input type="radio" name="role" value="passenger" defaultChecked className="mr-2" />
                                Passenger
                            </label>
                            <label className="flex items-center justify-center p-3 border border-zinc-700 rounded-lg cursor-pointer bg-zinc-950 text-zinc-300 hover:bg-zinc-900">
                                <input type="radio" name="role" value="driver" className="mr-2" />
                                Driver
                            </label>
                        </div>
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
                            {loading ? 'Creating account...' : 'Sign up'}
                        </Button>
                    </div>

                    <div className="text-center text-sm">
                        <Link href="/login" className="font-medium text-white hover:underline">
                            Already have an account? Sign in
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
