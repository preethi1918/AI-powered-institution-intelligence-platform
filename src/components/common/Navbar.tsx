import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Logo } from './Logo';
import {
  Bell,
  Search,
  Sparkles,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Menu,
  Shield,
  FileCheck2
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  toggleSidebar: () => void;
  openAIAssistant: () => void;
  onGlobalSearch?: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  toggleSidebar,
  openAIAssistant,
  onGlobalSearch
}) => {
  const { currentUser, exitDemoSession, notifications, markNotificationRead, institution } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (onGlobalSearch) {
        onGlobalSearch(searchQuery.trim());
      } else {
        setActiveTab('Activities');
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="px-4 sm:px-6 py-2 flex items-center justify-between gap-4">
        {/* Left Section: Menu Toggle + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-slate-100 rounded-lg transition-colors md:hidden"
            title="Toggle Sidebar Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button onClick={() => setActiveTab('Dashboard')} className="text-left">
            <Logo size="md" />
          </button>

          <div className="hidden lg:flex items-center gap-2 ml-4 pl-4 border-l border-slate-200 text-xs text-slate-500 font-medium">
            <span className="bg-sky-50 text-sky-800 font-semibold px-2.5 py-0.5 rounded-md border border-sky-200">
              {institution.code}
            </span>
            <span className="truncate max-w-[200px] text-slate-800 font-semibold">{institution.name}</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500">{institution.academicYear}</span>
          </div>
        </div>

        {/* Center: Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search students, faculty, activities, evidence, or criteria..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 hover:bg-slate-200/70 focus:bg-white text-slate-900 placeholder-slate-400 text-xs rounded-lg pl-10 pr-4 py-1.5 border border-slate-200 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all outline-none"
          />
        </form>

        {/* Right Section: AI Assistant trigger + Notifications + User Menu */}
        <div className="flex items-center gap-2">
          {/* Ask AI Button */}
          <button
            onClick={openAIAssistant}
            className="flex items-center gap-2 bg-gradient-to-r from-sky-600 via-indigo-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-medium text-xs px-3 py-1.5 rounded-lg shadow-xs hover:shadow-md transition-all group border border-sky-400/20"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-100 group-hover:rotate-12 transition-transform" />
            <span className="hidden sm:inline">Ask AI Intelligence</span>
            <span className="sm:hidden">AI</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-slate-100 rounded-lg relative transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                  <h4 className="font-semibold text-xs text-slate-800">Notifications</h4>
                  <span className="text-xs text-sky-600 font-medium">{unreadCount} unread</span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-slate-400 text-center">No notifications at present.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.linkModule) setActiveTab(n.linkModule);
                          setShowNotifications(false);
                        }}
                        className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition-colors ${
                          !n.read ? 'bg-sky-50/70' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-slate-800">{n.title}</p>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.timestamp}</span>
                        </div>
                        <p className="text-slate-600 mt-1 line-clamp-2 text-[11px]">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2 border-t border-slate-200 text-center">
                  <button
                    onClick={() => {
                      setActiveTab('Notifications');
                      setShowNotifications(false);
                    }}
                    className="text-xs font-medium text-sky-600 hover:text-sky-700"
                  >
                    View Notification Center
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1 pl-2 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors bg-white"
            >
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={currentUser?.name}
                className="w-6 h-6 rounded-md object-cover ring-1 ring-sky-500/40"
              />
              <span className="text-xs font-medium text-slate-700 hidden sm:inline max-w-[120px] truncate">
                {currentUser?.name.split(' ')[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-200">
                  <p className="font-semibold text-xs text-slate-800 truncate">{currentUser?.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                  <span className="inline-block mt-1 text-[10px] uppercase font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                    {currentUser?.role.replace('_', ' ')}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setActiveTab('Settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  Account Settings
                </button>

                <button
                  onClick={() => {
                    setActiveTab('Audit Logs');
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Shield className="w-3.5 h-3.5 text-slate-400" />
                  Security & Audit
                </button>

                <div className="border-t border-slate-200 my-1"></div>

                <button
                  onClick={() => {
                    exitDemoSession();
                    setShowProfileMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Switch Role / Exit Demo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
