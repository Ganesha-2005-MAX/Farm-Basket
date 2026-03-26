import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import VendorSidebar from './VendorSidebar';
import { useAuth } from '../../context/AuthContext';
import { Bell, Search, User } from 'lucide-react';

const VendorLayout: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  // Protect vendor routes
  if (!isAuthenticated || user?.role !== 'vendor') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Fixed Sidebar */}
      <VendorSidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4 bg-gray-50 px-4 py-2.5 rounded-2xl border border-gray-100 w-96 group focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:border-emerald-500 transition-all">
            <Search className="w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search products, orders..." 
              className="bg-transparent border-none focus:ring-0 text-sm font-bold w-full placeholder:text-gray-400"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-3 bg-gray-50 rounded-2xl text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all group">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white group-hover:scale-110 transition-transform" />
            </button>
            
            <div className="h-10 w-[1px] bg-gray-100" />

            <div className="flex items-center gap-4 group cursor-pointer">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-gray-900 leading-tight group-hover:text-emerald-600 transition-colors uppercase tracking-tight">{user.username}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-tight">{user.role} Account</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-0.5 shadow-lg shadow-emerald-200 group-hover:scale-105 transition-transform">
                <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center overflow-hidden">
                   {user.profilePic ? (
                     <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
                   ) : (
                     <User className="w-6 h-6 text-emerald-500" />
                   )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default VendorLayout;
