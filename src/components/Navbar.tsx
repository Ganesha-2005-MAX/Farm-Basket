import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Grid2x2 as Grid,
  ShoppingCart,
  Package,
  Heart,
  User as UserIcon,
  Apple,
  LogOut,
  ChevronDown,
  Store
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import RoleSelectionModal from './RoleSelectionModal';

const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { getTotalItems } = useCart();

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [modalTarget, setModalTarget] = useState('/login');
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openRoleModal = (target: string) => {
    setModalTarget(target);
    setIsRoleModalOpen(true);
    setIsUserDropdownOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setIsUserDropdownOpen(false);
    navigate('/');
  };

  const navItems = [
    { icon: Home, label: 'Home', path: isAuthenticated ? '/dashboard' : '/' },
    ...(isAuthenticated ? [
      { icon: Grid, label: 'Browse', path: '/products' },
      { icon: ShoppingCart, label: 'Cart', path: '/cart', badge: getTotalItems() },
      { icon: Package, label: 'Orders', path: '/orders' },
      { icon: Heart, label: 'Favorites', path: '/favorites' },
    ] : []),
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">

          {/* Logo Section */}
          <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center space-x-3 group shrink-0">
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-2 rounded-xl group-hover:rotate-12 transition-all duration-300 shadow-lg shadow-emerald-200/50">
              <Apple className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black text-gray-900 tracking-tight hidden sm:block">
              Farm<span className="text-emerald-600">Basket</span>
            </span>
          </Link>



          {/* Primary Navigation */}
          <div className="flex items-center space-x-4">

            {/* Nav Items (Desktop) */}
            <div className="hidden md:flex items-center space-x-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center space-x-2 group relative border border-transparent ${isActive(item.path)
                      ? 'text-emerald-700 bg-emerald-50/80 border-emerald-100 shadow-sm'
                      : 'text-gray-500 hover:text-emerald-600 hover:bg-gray-50 hover:scale-105 active:scale-95'
                    }`}
                >
                  <item.icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive(item.path) ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white border-2 border-white shadow-sm ring-1 ring-emerald-500/20 translate-x-1">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {/* Account & Auth Section */}
            <div className="flex items-center pl-4 border-l border-gray-100 ml-2">
              {isAuthenticated ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center space-x-3 p-1.5 rounded-full hover:bg-gray-50 transition-all group border border-transparent hover:border-gray-100"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-green-500 flex items-center justify-center text-white font-black text-sm shadow-md transition-transform group-hover:scale-105">
                      {user?.username?.[0].toUpperCase()}
                    </div>
                    <div className="hidden sm:block text-left mr-1">
                      <p className="text-sm font-bold text-gray-800 leading-none flex items-center gap-1">
                        {user?.username}
                        <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform duration-300 ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
                      </p>
                    </div>
                  </button>

                  {/* Dropdown Menu (Hackathon Polish) */}
                  {isUserDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="px-4 py-3 border-b border-gray-50 mb-1 bg-gray-50/30">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-relaxed">Member Account</p>
                        <p className="text-sm font-bold text-gray-900 truncate">{user?.email}</p>
                        <span className="inline-block mt-1.5 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[9px] font-black rounded-md uppercase">
                          {user?.role} Access
                        </span>
                      </div>

                      <Link to="/profile" className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors font-semibold">
                        <UserIcon className="w-4 h-4 opacity-70" />
                        <span>Profile Settings</span>
                      </Link>

                      <Link to="/favorites" className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-rose-50 hover:text-rose-500 transition-colors font-semibold">
                        <Heart className="w-4 h-4 opacity-70" />
                        <span>My Favorites</span>
                      </Link>

                      <Link to="/orders" className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 transition-colors font-semibold">
                        <Package className="w-4 h-4 opacity-70" />
                        <span>My Orders</span>
                      </Link>

                      {user?.role === 'vendor' && (
                        <Link to="/vendor-dashboard" className="flex items-center space-x-3 px-4 py-2.5 text-sm text-emerald-600 hover:bg-emerald-50 transition-colors font-bold">
                          <Store className="w-4 h-4" />
                          <span>Vendor Panel</span>
                        </Link>
                      )}

                      <div className="h-px bg-gray-50 my-1"></div>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors font-bold"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => openRoleModal('/login')}
                    className="text-sm font-bold text-gray-600 hover:text-emerald-600 transition-colors px-4 py-2"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => openRoleModal('/signup')}
                    className="bg-emerald-600 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-200 hover:shadow-emerald-300 hover:bg-emerald-700 hover:-translate-y-0.5 transition-all duration-300 active:scale-95"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>




      <RoleSelectionModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        targetPath={modalTarget}
      />
    </nav>
  );
};

export default Navbar;