'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Home, Calendar, BookOpen,
  Users, Briefcase, Settings, LogOut, Heart, Newspaper, Images, HandCoins, ReceiptIndianRupee, UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: Home, label: 'Accommodations', href: '/accommodation' },
  { icon: Calendar, label: 'Events', href: '/events' },
  { icon: BookOpen, label: 'Magazine', href: '/magazine' },
  { icon: Newspaper, label: 'News', href: '/news' },
  { icon: Heart, label: 'Matrimonial', href: '/matrimonial' },
  { icon: Briefcase, label: 'Careers', href: '/career' },
  { icon: Images, label: 'Gallery', href: '/gallery' },
  { icon: HandCoins, label: 'Donations', href: '/donations' },
  { icon: ReceiptIndianRupee, label: 'Transactions', href: '/transactions' },
  { icon: UserCheck, label: 'Membership Requests', href: '/memberships' },
  { icon: Users, label: 'Users', href: '/users' },
  { icon: Settings, label: 'Site Settings', href: '/settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  return (
    <aside className="w-64 bg-[#1a120b] text-white flex flex-col fixed inset-y-0 z-50">
      <div className="p-4 shrink-0">
        <Link href="/" className="block px-1 py-2">
          <Image src="/assets/logo-sahu.png" alt="Sahu Sabha Logo" width={1365} height={410} className="w-full h-auto opacity-90" priority />
        </Link>
        <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">Admin Panel</p>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-4 space-y-1 pb-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                isActive 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} className={isActive ? 'text-white' : 'text-gray-500 group-hover:text-primary transition-colors'} />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Always visible: the menu above scrolls, this footer does not */}
      <div className="shrink-0 p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 shrink-0 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold uppercase">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{user?.name || 'Admin'}</p>
            <p className="text-[11px] text-gray-500 truncate">Administrator</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-400/30 text-red-400 hover:bg-red-400/10 hover:border-red-400/50 transition-all"
        >
          <LogOut size={17} />
          <span className="text-sm font-bold">Logout</span>
        </button>
      </div>
    </aside>
  );
}
