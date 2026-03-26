import React, { useState, useEffect } from 'react';
import {
  User, Mail, Phone, MapPin, Edit3, Save, X, LogOut,
  Camera, Store, ShoppingBag, Heart, Package, ChevronRight,
  CreditCard, Bell, Shield
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Toast from '../components/Toast';

const ProfilePage: React.FC = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const [stats, setStats] = useState({ totalOrders: 0, totalSpent: 0, favorites: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    profilePic: user?.profilePic || null as string | null,
    shopName: user?.shopName || ''
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const isVendor = user?.role === 'vendor';

  // Member since
  const memberSince = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoadingStats(true);
      try {
        const { data: orders } = await supabase
          .from('orders')
          .select('id, total, orderDate, status')
          .eq('userId', user.id)
          .order('orderDate', { ascending: false })
          .limit(20);

        const { data: favs } = await supabase
          .from('favorites')
          .select('id')
          .eq('userId', user.id);

        const allOrders = orders || [];
        setStats({
          totalOrders: allOrders.length,
          totalSpent: allOrders.reduce((s, o) => s + Number(o.total), 0),
          favorites: (favs || []).length
        });
        setRecentOrders(allOrders.slice(0, 3));

        // If vendor, fetch additional profile data from vendor_profiles
        if (isVendor) {
          const { data: vendorData } = await supabase
            .from('vendor_profiles')
            .select('*')
            .eq('userId', user.id)
            .maybeSingle();
          
          if (vendorData) {
            setFormData(prev => ({
              ...prev,
              shopName: vendorData.shop_name || prev.shopName,
              location: vendorData.location || prev.location,
              phone: vendorData.phone || prev.phone,
              profilePic: vendorData.logo_url || prev.profilePic
            }));
          }
        }
      } catch (e) {
        console.error('Error loading profile data:', e);
      } finally {
        setLoadingStats(false);
      }
    };
    load();
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, profilePic: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    const success = await updateProfile({
      username: formData.username, phone: formData.phone,
      location: formData.location, profilePic: formData.profilePic ?? undefined,
      shopName: formData.shopName
    });
    if (success) { setIsEditing(false); setToast({ message: 'Profile updated!', type: 'success' }); }
    else setToast({ message: 'Update failed.', type: 'error' });
  };

  const handleCancel = () => {
    setFormData({ username: user?.username || '', email: user?.email || '', phone: user?.phone || '', location: user?.location || '', profilePic: user?.profilePic || null, shopName: user?.shopName || '' });
    setIsEditing(false);
  };

  const statusColor: Record<string, string> = {
    delivered: 'bg-emerald-100 text-emerald-700',
    confirmed: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    pending: 'bg-amber-100 text-amber-700',
  };

  if (!user) return null;

  const accentGrad = isVendor ? 'from-orange-500 to-amber-400' : 'from-emerald-500 to-teal-400';
  const accentText = isVendor ? 'text-orange-500' : 'text-emerald-600';
  const accentBorder = isVendor ? 'focus:border-orange-500 focus:ring-orange-500/10' : 'focus:border-emerald-500 focus:ring-emerald-500/10';
  const accentIcon = isVendor ? 'text-orange-400' : 'text-emerald-400';

  return (
    <div className="min-h-screen bg-gray-50 pb-24 font-sans">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">

        {/* ── Profile Card ────────────────────────────── */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Colored Header */}
          <div className={`bg-gradient-to-r ${accentGrad} px-6 py-8`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="relative group/av">
                  <div className="w-20 h-20 rounded-2xl bg-white overflow-hidden flex items-center justify-center shadow-lg border-2 border-white/30">
                    {formData.profilePic
                      ? <img src={formData.profilePic} alt="Profile" className="w-full h-full object-cover" />
                      : <User className={`w-10 h-10 ${accentText}`} />
                    }
                    {isEditing && (
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover/av:opacity-100 transition-opacity flex flex-col items-center justify-center text-white"
                      >
                        <Camera className="w-5 h-5" />
                        <span className="text-[9px] font-black uppercase mt-1">Change</span>
                      </button>
                    )}
                  </div>
                  {/* Online dot */}
                  <span className="absolute bottom-1 right-1 w-3 h-3 bg-green-400 border-2 border-white rounded-full" />
                  <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                </div>

                <div className="text-white">
                  <h1 className="text-2xl font-black leading-tight">{user.username}</h1>
                  <p className="text-white/70 text-sm font-medium">{user.email}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="bg-white/20 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest border border-white/20">
                      {isVendor ? '🏪 Vendor' : '🛒 Customer'}
                    </span>
                    <span className="bg-white/20 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full border border-white/20">
                      Since {memberSince}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className="bg-white/20 hover:bg-white/30 p-3 rounded-xl transition-all border border-white/20 backdrop-blur-sm"
              >
                {isEditing ? <X className="w-5 h-5 text-white" /> : <Edit3 className="w-5 h-5 text-white" />}
              </button>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100">
            {[
              { label: 'Orders', value: loadingStats ? '—' : stats.totalOrders, icon: Package },
              { label: 'Spent', value: loadingStats ? '—' : `₹${stats.totalSpent.toLocaleString('en-IN')}`, icon: CreditCard },
              { label: 'Saved', value: loadingStats ? '—' : stats.favorites, icon: Heart },
            ].map(s => (
              <div key={s.label} className="flex flex-col items-center py-4 gap-1">
                <span className="text-xl font-black text-gray-900">{s.value}</span>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Form fields */}
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { label: 'Full Name', key: 'username', icon: User, type: 'text' },
                { label: 'Email Address', key: 'email', icon: Mail, type: 'email', locked: true },
                { label: 'Phone Number', key: 'phone', icon: Phone, type: 'tel' },
                { label: 'Location', key: 'location', icon: MapPin, type: 'text', placeholder: 'e.g. Mumbai, India' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">{f.label}</label>
                  <div className="relative">
                    <f.icon className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isEditing && !f.locked ? accentIcon : 'text-gray-300'}`} />
                    <input
                      type={f.type}
                      value={(formData as any)[f.key]}
                      onChange={e => setFormData({ ...formData, [f.key]: e.target.value })}
                      disabled={!isEditing || !!f.locked}
                      placeholder={f.placeholder}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm font-semibold border transition-all outline-none
                        ${isEditing && !f.locked
                          ? `bg-white border-gray-200 focus:ring-4 ${accentBorder}`
                          : 'bg-gray-50 border-transparent text-gray-600 cursor-default'}`}
                    />
                  </div>
                </div>
              ))}
              {isVendor && (
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Shop Name</label>
                  <div className="relative">
                    <Store className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isEditing ? 'text-orange-400' : 'text-gray-300'}`} />
                    <input
                      type="text"
                      value={formData.shopName}
                      onChange={e => setFormData({ ...formData, shopName: e.target.value })}
                      disabled={!isEditing}
                      placeholder="Your shop name"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm font-semibold border transition-all outline-none
                        ${isEditing ? 'bg-white border-gray-200 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500' : 'bg-gray-50 border-transparent text-gray-600 cursor-default'}`}
                    />
                  </div>
                </div>
              )}
            </div>

            {isEditing ? (
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className={`flex-1 bg-gradient-to-r ${accentGrad} text-white font-black py-3.5 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg`}>
                  <Save className="w-4 h-4" /> Save Changes
                </button>
                <button onClick={handleCancel} className="flex-1 bg-gray-100 hover:bg-gray-150 text-gray-600 font-bold py-3.5 rounded-xl transition-all">
                  Cancel
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* ── Quick Actions ───────────────────────────── */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-6 pt-5 pb-3">My Account</p>
          {[
            { icon: Package, label: 'My Orders', sub: `${stats.totalOrders} orders placed`, path: '/orders', color: 'bg-blue-50 text-blue-500' },
            { icon: Heart, label: 'My Favourites', sub: `${stats.favorites} saved items`, path: '/favorites', color: 'bg-rose-50 text-rose-500' },
            { icon: ShoppingBag, label: 'Browse Products', sub: 'Shop fresh seasonal produce', path: '/products', color: 'bg-emerald-50 text-emerald-500' },
          ].map(item => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-4 px-6 py-4 hover:bg-gray-50/80 transition-colors group"
            >
              <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center shrink-0`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-black text-gray-900 text-sm">{item.label}</p>
                <p className="text-xs text-gray-400 font-medium">{item.sub}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
            </button>
          ))}
        </div>

        {/* ── Recent Orders ───────────────────────────── */}
        {recentOrders.length > 0 && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-gray-900">Recent Orders</h3>
              <button onClick={() => navigate('/orders')} className={`text-xs font-black ${accentText} uppercase tracking-widest`}>
                View All
              </button>
            </div>
            <div className="space-y-3">
              {recentOrders.map(o => (
                <div key={o.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-black text-sm text-gray-900">Order #{o.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                      {new Date(o.orderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider ${statusColor[o.status] || 'bg-gray-100 text-gray-500'}`}>
                      {o.status}
                    </span>
                    <span className="font-black text-gray-900 text-sm">₹{Number(o.total).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Settings & Logout ────────────────────────── */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-6 pt-5 pb-3">Settings</p>
          {[
            { icon: Bell, label: 'Notifications', sub: 'Order updates & offers', color: 'bg-amber-50 text-amber-500' },
            { icon: Shield, label: 'Privacy & Security', sub: 'Manage your data', color: 'bg-purple-50 text-purple-500' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/80 transition-colors cursor-pointer group">
              <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center shrink-0`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-black text-gray-900 text-sm">{item.label}</p>
                <p className="text-xs text-gray-400 font-medium">{item.sub}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-all" />
            </div>
          ))}

          {/* Logout */}
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center gap-4 px-6 py-4 hover:bg-red-50/70 transition-colors group"
          >
            <div className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-black text-red-500 text-sm">Log Out</p>
              <p className="text-xs text-gray-400 font-medium">Sign out of your account</p>
            </div>
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;