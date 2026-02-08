import React from 'react';
import { cn } from '../../utils/cn';
import { Search, Bell, Menu, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Navbar = ({ onMenuClick, isMobile }) => {
  const { user } = useAuth();

  return (
    <nav className="h-16 px-4 md:px-6 flex items-center justify-between border-b border-white/5 bg-dark-bg/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {isMobile && (
          <button 
            onClick={onMenuClick}
            className="p-2 -ml-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}
        
        {/* Search Bar - hidden on small mobile */}
        <div className="hidden md:flex items-center bg-white/5 rounded-xl px-4 py-2 w-64 lg:w-96 border border-white/5 focus-within:border-primary-500/30 focus-within:ring-1 focus-within:ring-primary-500/30 transition-all">
          <Search className="w-4 h-4 text-gray-400 mr-2" />
          <input 
            type="text" 
            placeholder="Search orders, customers..." 
            className="bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 w-full"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        <button className="relative p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-dark-bg"></span>
        </button>

        <div className="flex items-center gap-3 pl-3 border-l border-white/5">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-white">Admin</p>
            <p className="text-xs text-gray-500 truncate max-w-[120px]">{user?.phone || 'User'}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 p-[1px]">
            <div className="w-full h-full rounded-full bg-dark-bg flex items-center justify-center">
                <User className="w-5 h-5 text-primary-400" />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
