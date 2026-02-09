import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { cn } from '../../utils/cn';
import { 
  LayoutDashboard, ShoppingBag, ListOrdered, CalendarClock, CalendarDays, 
  UtensilsCrossed, FileText, Gift, MessageSquare, Users, BarChart3, 
  Settings, LogOut, ChevronLeft, ChevronRight, ScrollText, Mail
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNotifications } from '../../context/NotificationContext';

const Sidebar = ({ isOpen, setIsOpen, isMobile, onCloseMobile }) => {
  const navigate = useNavigate();
  const { unreadOrders, unreadReservations } = useNotifications();

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/admin/login');
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to log out');
    }
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: ShoppingBag, label: 'Orders', path: '/admin/orders' },
    { icon: CalendarClock, label: 'Reservations', path: '/admin/reservations' },
    { icon: CalendarDays, label: 'Events & Bookings', path: '/admin/events' },
    { icon: UtensilsCrossed, label: 'Menu Items', path: '/admin/menu-items' },
    { icon: ScrollText, label: 'Menu Categories', path: '/admin/menu-categories' },
    { icon: MessageSquare, label: 'Reviews', path: '/admin/reviews' },
    { icon: Gift, label: 'Coupons', path: '/admin/coupons' },
    { icon: FileText, label: 'Blog Posts', path: '/admin/blog-posts' },
    { icon: Mail, label: 'Messages', path: '/admin/contact-messages' },
    { icon: Users, label: 'Customers', path: '/admin/customers' },
    { icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  const sidebarClasses = cn(
    "fixed top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out border-r border-white/5 bg-dark-bg/95 backdrop-blur-xl flex flex-col",
    isOpen ? "w-64" : "w-20",
    isMobile && !isOpen && "-translate-x-full",
    isMobile && isOpen && "translate-x-0 w-64"
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30"
          onClick={onCloseMobile}
        />
      )}

      <aside className={sidebarClasses}>
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/5">
          <div className={cn("flex items-center gap-3 overflow-hidden transition-all duration-300", !isOpen && "w-0 opacity-0")}>
            <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary-400 font-bold text-lg">B</span>
            </div>
            <span className="font-bold text-white tracking-wide whitespace-nowrap">Bangla Bhoj</span>
          </div>
          
          {!isMobile && (
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors ml-auto"
            >
              {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={isMobile ? onCloseMobile : undefined}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
                isActive 
                  ? "bg-primary-500/10 text-primary-400" 
                  : "text-gray-400 hover:text-white hover:bg-white/5",
                !isOpen && "justify-center"
              )}
            >
              <div className="relative">
                <item.icon className={cn("flex-shrink-0 transition-colors", isOpen ? "w-5 h-5" : "w-6 h-6")} />
                {item.label === 'Orders' && unreadOrders > 0 && (
                  <span className={`absolute -top-1 -right-1 block h-2.5 w-2.5 rounded-full ring-2 ring-dark-bg bg-red-500 ${!isOpen ? 'top-0 right-0' : ''}`} />
                )}
                {item.label === 'Reservations' && unreadReservations > 0 && (
                  <span className={`absolute -top-1 -right-1 block h-2.5 w-2.5 rounded-full ring-2 ring-dark-bg bg-red-500 ${!isOpen ? 'top-0 right-0' : ''}`} />
                )}
              </div>
              
              <span className={cn(
                "font-medium whitespace-nowrap transition-all duration-300 flex-1 flex items-center justify-between",
                !isOpen && "hidden opacity-0 w-0"
              )}>
                {item.label}
                 {item.label === 'Orders' && unreadOrders > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-2">
                        {unreadOrders}
                    </span>
                 )}
                 {item.label === 'Reservations' && unreadReservations > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-2">
                        {unreadReservations}
                    </span>
                 )}
              </span>

              {/* Tooltip for collapsed state */}
              {!isOpen && !isMobile && (
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-dark-card border border-white/10 rounded-lg text-sm text-white opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap">
                  {item.label}
                </div>
              )}
            </NavLink>
          ))}
        </div>

        {/* Footer / Logout */}
        <div className="p-3 border-t border-white/5">
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors group",
              !isOpen && "justify-center"
            )}
          >
            <LogOut className={cn("flex-shrink-0", isOpen ? "w-5 h-5" : "w-6 h-6")} />
            <span className={cn(
              "font-medium whitespace-nowrap transition-all duration-300",
              !isOpen && "hidden opacity-0 w-0"
            )}>
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
