'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';

// Create a context to hold authentication state
const AuthContext = createContext();

// This is a custom hook that allows components to easily access the user's auth state
export const useAuth = () => useContext(AuthContext);

// This is the provider component that wraps your entire application
export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Listen for changes in authentication state (login, logout)
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
            
            const isAuthPage = pathname === '/login' || pathname === '/signup';

            // If the user is not logged in and not on an authentication page, redirect to login
            if (!currentUser && !isAuthPage) {
                router.push('/login');
            }
        });
        
        // Cleanup the listener when the component unmounts
        return () => unsubscribe();
    }, [router, pathname]);

    // Show a loading screen while checking for the user's status
    if (loading) {
        return <div className="flex h-screen items-center justify-center bg-black text-white">Loading Stoxion...</div>;
    }

    // Provide the user state to all child components
    return (
        <AuthContext.Provider value={{ user }}>
            {children}
        </AuthContext.Provider>
    );
}
