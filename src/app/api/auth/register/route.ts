
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';

export async function POST(req: Request) {
    try {
        const { name, email, password, role } = await req.json();



        await connectToDatabase();

        // 1. Validate Email Domain
        if (!email.endsWith('@university.edu')) {
            return NextResponse.json(
                { message: 'Email must belong to @university.edu' },
                { status: 400 }
            );
        }

        // 2. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json(
                { message: 'User already exists' },
                { status: 400 }
            );
        }

        // 3. Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Create User
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'passenger',
        });

        return NextResponse.json(
            { message: 'User created successfully', userId: newUser._id, role: newUser.role },
            { status: 201 }
        );
    } catch (error: any) {
        return NextResponse.json(
            { message: error.message || 'Something went wrong' },
            { status: 500 }
        );
    }
}
