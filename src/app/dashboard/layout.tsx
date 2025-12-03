'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { getToken, logoutUser } from '@/lib/auth'; // 👈 IMPORT THIS

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        // 👇 FIX: Use getToken() so it looks for "accessToken" correctly
        const token = getToken();
        
        if (!token) {
            router.push('/login');
        } else {
            setAuthorized(true);
        }
    }, [router]);

    if (!authorized) {
        return null; // or a loading spinner
    }

    return (
        <div className="p-6">
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Positions Dashboard</h1>
                <Button 
                    variant="destructive" 
                    onClick={() => {
                        logoutUser(); // 👇 FIX: Use the helper to remove the correct key
                        router.push('/login');
                    }}
                >
                    Logout
                </Button>
            </header>
            {children}
        </div>
    );
}