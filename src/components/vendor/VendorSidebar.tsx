import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  UserCircle, 
  LogOut,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const VendorSidebar: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/vendor/dashboard' },
    { icon: Package, label: 'Products', path: '/vendor/products' },
    { icon: ShoppingCart, label: 'Orders', path: '/vendor/orders' },
    { icon: ClipboardList, label: 'Inventory', path: '/vendor/inventory' },
    { icon: BarChart3, label: 'Analytics', path: '/vendor/analytics' },
    { icon: UserCircle, label: 'Profile', path: '/vendor/profile' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0 z-50">
      {/* Logo */}
      <div className="p-6 border-b border-gray-50 flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
          <Package className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-sm font-black text-gray-900 uppercase tracking-tighter">Farm Basket</h1>
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Vendor Hub</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto mt-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center justify-between p-3 rounded-xl transition-all duration-300 group ${
                isActive
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <div className="flex items-center gap-3">
              <item.icon className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-widest">{item.label}</span>
            </div>
            <ChevronRight className="w-4 h-4 opacity-0 group-[.active]:opacity-100 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-gray-50">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 p-3 text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300 group"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-bold uppercase tracking-widest">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default VendorSidebar;
