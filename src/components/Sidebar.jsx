'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Wallet, BrainCircuit, Star, Newspaper, Settings } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Portfolio', href: '/portfolio', icon: Wallet },
  { name: 'AI Predictions', href: '/predictions', icon: BrainCircuit },
  { name: 'Watchlist', href: '/watchlist', icon: Star },
  { name: 'Market News', href: '/news', icon: Newspaper },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="h-screen sticky top-0 left-0 w-64 bg-black border-r border-gray-800 flex-col hidden lg:flex">
      {/* Logo Only (no container box) */}
      <div className="flex justify-center items-center mt-6 mb-4">
        <Image
          src="/stoxion-logo.png"
          alt="Stoxion Logo"
          width={220}       // make logo bigger
          height={70}
          className="w-[220px] h-auto" // scales proportionally
          priority
        />
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-4 mt-6">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center py-3 px-4 my-2 rounded-lg cursor-pointer
                transition-colors duration-200
                ${
                  isActive
                    ? 'bg-green-500/10 text-green-400 font-semibold'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }
              `}
            >
              <item.icon className="w-6 h-6" />
              <span className="ml-4 text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
