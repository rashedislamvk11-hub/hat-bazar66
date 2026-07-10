import React from 'react';
import { ShoppingBag, Heart, ShieldAlert, Moon, Sun, ClipboardList, LogOut } from 'lucide-react';

interface HeaderProps {
  logo: string;
  currentView: 'home' | 'wishlist' | 'orders' | 'admin';
  onViewChange: (view: 'home' | 'wishlist' | 'orders' | 'admin') => void;
  wishlistCount: number;
  adminLoggedIn: boolean;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
}

export default function Header({
  logo,
  currentView,
  onViewChange,
  wishlistCount,
  adminLoggedIn,
  onLogout,
  darkMode,
  setDarkMode,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Brand and Logo */}
        <div 
          onClick={() => onViewChange('home')} 
          className="flex items-center space-x-3 cursor-pointer group"
          id="brand-logo-container"
        >
          {logo ? (
            <img 
              src={logo} 
              alt="Hat Bazar Logo" 
              className="h-10 w-10 rounded-lg object-contain border border-rose-500/30 shadow-xs transition-transform duration-300 group-hover:scale-105"
              referrerPolicy="no-referrer"
              id="header-custom-logo"
            />
          ) : (
            <div 
              className="h-10 w-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-rose-500/20 group-hover:rotate-6 transition-transform duration-300"
              id="header-fallback-logo"
            >
              <ShoppingBag className="h-5 w-5" />
            </div>
          )}
          <span className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-amber-500 dark:from-rose-500 dark:to-amber-400 font-sans">
            Hat Bazar
          </span>
        </div>

        {/* Navigation / Actions */}
        <nav className="flex items-center space-x-1 sm:space-x-3">
          
          {/* Home */}
          <button
            onClick={() => onViewChange('home')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              currentView === 'home'
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            id="nav-home"
          >
            হোম
          </button>

          {/* Wishlist */}
          <button
            onClick={() => onViewChange('wishlist')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all duration-200 relative ${
              currentView === 'wishlist'
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            id="nav-wishlist"
          >
            <Heart className={`h-4.5 w-4.5 ${wishlistCount > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span className="hidden sm:inline">পছন্দের তালিকা</span>
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold animate-pulse">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Orders Tracker */}
          <button
            onClick={() => onViewChange('orders')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all duration-200 ${
              currentView === 'orders'
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            id="nav-orders"
          >
            <ClipboardList className="h-4.5 w-4.5" />
            <span className="hidden sm:inline">অর্ডার চেক করুন</span>
          </button>

          {/* Admin Panel Button */}
          <button
            onClick={() => onViewChange('admin')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all duration-200 ${
              currentView === 'admin'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            id="nav-admin"
          >
            <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />
            <span>{adminLoggedIn ? 'অ্যাডমিন ড্যাশবোর্ড' : 'অ্যাডমিন'}</span>
          </button>

          {/* Separator */}
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
            aria-label="Toggle Dark Mode"
            id="dark-mode-toggle"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Admin Logout Helper inside Header (when admin is logged in) */}
          {adminLoggedIn && (
            <button
              onClick={onLogout}
              className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all duration-200 cursor-pointer"
              title="লগআউট করুন"
              id="header-logout-btn"
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}

        </nav>
      </div>
    </header>
  );
}
