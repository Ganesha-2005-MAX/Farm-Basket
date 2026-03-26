import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  AlertTriangle,
  TrendingUp,
  Clock,
  ChevronRight,
  PackageCheck
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';


const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    activeProducts: 0,
    lowStock: 0
  });
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // 1. Fetch Products Stats
      const { data: products, error: prodError } = await supabase
        .from('products')
        .select('id, stock, price, is_active')
        .eq('vendorId', user?.id);

      if (prodError) throw prodError;

      const activeCount = products?.filter(p => p.is_active).length || 0;
      const lowStockCount = products?.filter(p => p.stock < 10).length || 0;

      // 2. Fetch Orders for this vendor's products
      const { data: orderItems, error: orderError } = await supabase
        .from('order_items')
        .select(`
          quantity,
          products!inner(*),
          orders!inner(*)
        `)
        .eq('products.vendorId', user?.id)
        .order('orders(orderDate)', { ascending: false });

      if (orderError) throw orderError;

      // Calculate Weekly Trend (last 7 days)
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const last7Days: any[] = [];
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        last7Days.push({ 
          day: days[d.getDay()], 
          fullDate: d.toISOString().split('T')[0],
          val: 0,
          color: i % 2 === 0 ? 'bg-emerald-500' : 'bg-emerald-400'
        });
      }

      const orderMap = new Map();
      let totalSalesAmount = 0;

      orderItems?.forEach((item: any) => {
        const orderId = item.orders.id;
        if (!orderMap.has(orderId)) {
          orderMap.set(orderId, item.orders);
        }
        totalSalesAmount += (item.quantity * item.products.price);

        // Add to weekly trend if within last 7 days
        const itemDate = new Date(item.orders.orderDate).toISOString().split('T')[0];
        const dayMatch = last7Days.find(d => d.fullDate === itemDate);
        if (dayMatch) {
          dayMatch.val += (item.quantity * item.products.price);
        }
      });

      // Normalize weekly trend values for the progress bars (max = 100%)
      const maxVal = Math.max(...last7Days.map(d => d.val), 100);
      const normalizedWeekly = last7Days.map(d => ({
        ...d,
        percentage: (d.val / maxVal) * 100
      }));

      setStats({
        totalSales: totalSalesAmount,
        totalOrders: orderMap.size,
        activeProducts: activeCount,
        lowStock: lowStockCount
      });

      setWeeklyData(normalizedWeekly);

      // Get last 5 unique orders
      const uniqueOrders = Array.from(orderMap.values()).slice(0, 5);
      setRecentOrders(uniqueOrders);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    { 
      label: 'Total Revenue', 
      value: `₹${stats.totalSales.toLocaleString()}`, 
      icon: DollarSign, 
      color: 'bg-emerald-500', 
      trend: stats.totalSales > 0 ? 'Growing' : 'Start Selling', 
      trendUp: true 
    },
    { 
      label: 'Total Orders', 
      value: stats.totalOrders.toString(), 
      icon: ShoppingCart, 
      color: 'bg-blue-500', 
      trend: stats.totalOrders > 0 ? 'Active' : 'Real-time', 
      trendUp: true 
    },
    { 
      label: 'Active Products', 
      value: stats.activeProducts.toString(), 
      icon: Package, 
      color: 'bg-purple-500', 
      trend: 'Live', 
      trendUp: true 
    },
    { 
      label: 'Low Stock Alert', 
      value: stats.lowStock.toString(), 
      icon: AlertTriangle, 
      color: stats.lowStock > 0 ? 'bg-rose-500' : 'bg-gray-400', 
      trend: stats.lowStock > 0 ? 'Action Reqd' : 'Optimal', 
      trendUp: false 
    },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Vendor Overview</h1>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1">Real-time performance at a glance</p>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl shadow-sm border border-gray-100">
          <Clock className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-black text-gray-600 uppercase tracking-widest">
            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 group hover:-translate-y-1 transition-all duration-500">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-14 h-14 ${card.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                <card.icon className="w-7 h-7 text-white" />
              </div>
              <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${card.trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {card.trendUp ? <TrendingUp className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                {card.trend}
              </div>
            </div>
            <h3 className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-1">{card.label}</h3>
            <p className="text-3xl font-black text-gray-900">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-50 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                <PackageCheck className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight">Recent Orders</h2>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Last 5 customers orders</p>
              </div>
            </div>
            <button className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:text-emerald-700 underline underline-offset-4 decoration-2">
              View All
            </button>
          </div>

          {recentOrders.length > 0 ? (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-5 bg-gray-50/50 hover:bg-white rounded-[2rem] border border-transparent hover:border-gray-100 hover:shadow-lg transition-all duration-500 group">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center border border-emerald-100">
                        <User className="w-5 h-5 text-emerald-600" />
                      </div>
                    </div>
                    <div>
                      <p className="font-black text-gray-900 tracking-tight">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(order.orderDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-6">
                    <div className="hidden sm:block text-right">
                       <p className="text-sm font-black text-emerald-600 tracking-tight">₹{order.total}</p>
                       <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                         order.status === 'delivered' ? 'bg-emerald-100 text-emerald-600' : 
                         order.status === 'pending' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                       }`}>
                         {order.status}
                       </span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center bg-gray-50/50 rounded-[2rem] border-2 border-dashed border-gray-100">
              <Package className="w-12 h-12 text-gray-200 mb-4" />
              <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No recent orders found</p>
            </div>
          )}
        </div>

        {/* Growth Trend / Mini Chart */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-50 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-all duration-500">
           <div className="absolute -right-10 -top-10 w-40 h-40 bg-emerald-50 rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity" />
           <div className="relative z-10 flex-1">
             <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100">
                  <TrendingUp className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight">Growth Trend</h2>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Weekly Sales Performance</p>
                </div>
             </div>
             
             <div className="space-y-6">
                {weeklyData.length > 0 ? (
                  weeklyData.slice(-4).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-gray-400">
                      <span className="w-8">{item.day}</span>
                      <div className="flex-1 mx-4 h-2 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                        <div 
                          className={`h-full ${item.color} shadow-[0_0_10px_rgba(16,185,129,0.2)] transition-all duration-1000`} 
                          style={{ width: `${item.percentage}%` }} 
                        />
                      </div>
                      <span className="text-gray-900 w-8 text-right">₹{item.val.toLocaleString()}</span>
                    </div>
                  ))
                ) : (
                  <div className="py-12 flex flex-col items-center opacity-20">
                     <TrendingUp className="w-12 h-12 mb-4" />
                     <p className="text-[10px] font-black uppercase tracking-widest">No Recent Sales</p>
                  </div>
                )}
             </div>
           </div>
           
           <div className="mt-10 pt-8 border-t border-gray-50">
             <button className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-200 active:scale-95 transition-all">
                Full Analytics Report
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

// Internal icon component to avoid missing import
const User: React.FC<any> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export default Dashboard;
