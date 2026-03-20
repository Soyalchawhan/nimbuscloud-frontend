'use client';

import { useState } from 'react';
import { Cloud, Search, LogOut, Settings, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDriveStore } from '@/store/driveStore';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

interface TopNavProps {
  onMenuToggle: () => void;
}

export function TopNav({ onMenuToggle }: TopNavProps) {
  const { searchQuery, setSearchQuery, setSection } = useDriveStore();
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (value.length >= 2) setSection('drive');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'U';

  return (
    <header className="h-14 bg-[#0a0f1a] border-b border-surface-500 flex items-center gap-3 px-4 flex-shrink-0">
      {/* Menu toggle */}
      <button className="btn btn-ghost p-1.5" onClick={onMenuToggle}>
        <Menu size={18} />
      </button>

      {/* Brand */}
      <div className="flex items-center gap-2 mr-4">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
          <Cloud size={14} className="text-white" />
        </div>
        <span className="font-bold text-sm tracking-tight text-slate-100">NimbusCloud</span>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          className="input pl-9 text-sm"
          placeholder="Search files and folders…"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {/* User menu */}
      <div className="relative ml-auto">
        <button
          className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs font-semibold text-white cursor-pointer"
          onClick={() => setShowUserMenu((v) => !v)}
        >
          {initials}
        </button>

        {showUserMenu && (
          <div className="absolute right-0 top-10 w-52 bg-surface-800 border border-surface-500 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
            <div className="px-4 py-3 border-b border-surface-500">
              <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
            <div className="p-1.5">
            <button
             className={cn('w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-surface-700 hover:text-slate-200 transition-colors')}
              onClick={() => {
                setShowUserMenu(false);
                alert('Settings coming soon!');
              }}
            >
              <Settings size={14} />
              Settings
            </button>
              <button
                className={cn('w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-950/30 transition-colors')}
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
