'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../components/AuthProvider';
import { UserCircle, Settings, LogOut, Search, Bell } from 'lucide-react';

export default function Header() {
    const { user } = useAuth(); // Get user state from our global context
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    // Function to handle user sign-out
    const handleSignOut = async () => {
        try {
            await signOut(auth);
            router.push('/login');
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };
    
    // Don't render the header on login or signup pages
    if (pathname === '/login' || pathname === '/signup') {
        return null;
    }

    // Show a minimal header while the user state is loading
    if (!user) {
        return (
             <header className="sticky top-0 z-10 flex items-center justify-between h-20 px-4 sm:px-6 lg:px-8 bg-black border-b border-gray-800" />
        );
    }

    // Prepare user details for display
    const userName = user?.displayName || user?.email?.split('@')[0] || "User";
    const userEmail = user?.email || "";
    const userPhoto = user?.photoURL;

    // Effect to close the dropdown when clicking outside of it
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownOpen && !event.target.closest('.profile-menu-container')) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [dropdownOpen]);


    return (
        <header className="sticky top-0 z-10 flex items-center justify-between h-20 px-4 sm:px-6 lg:px-8 bg-black border-b border-gray-800">
            {/* STOXION Title */}
            <div className="flex items-center">
                <h1 className="font-logo text-2xl font-bold text-amber-400 tracking-widest uppercase">
                    Stoxion
                </h1>
            </div>

            {/* Right side icons and profile */}
            <div className="flex items-center space-x-4">
                 {/* Search Bar */}
                <div className="hidden md:flex items-center w-full max-w-md relative">
                    <Search className="text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" size={20} />
                    <input
                        type="text"
                        placeholder="Search for stocks..."
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg h-10 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                    />
                </div>
                 <div className="relative">
                    <Bell className="text-gray-400 hover:text-white cursor-pointer" />
                    <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-green-500 ring-2 ring-black" />
                </div>
                
                {/* Profile Dropdown */}
                <div className="relative profile-menu-container">
                    <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center focus:outline-none">
                        {userPhoto ? (
                            <Image src={userPhoto} alt="Profile" width={40} height={40} className="rounded-full" />
                        ) : (
                            <UserCircle className="w-10 h-10 text-gray-400" />
                        )}
                    </button>

                    {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-64 bg-gray-900 border border-gray-800 rounded-lg shadow-lg py-2 z-20">
                            <div className="px-4 py-2 border-b border-gray-700">
                                <p className="font-semibold text-white">{userName}</p>
                                <p className="text-sm text-gray-400 truncate">{userEmail}</p>
                            </div>
                            <ul className="mt-2">
                                <li>
                                    <button
                                        onClick={handleSignOut}
                                        className="w-full text-left flex items-center px-4 py-2 text-gray-300 hover:bg-gray-800 hover:text-white"
                                    >
                                        <LogOut className="w-5 h-5 mr-3" />
                                        Sign Out
                                    </button>
                                </li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

