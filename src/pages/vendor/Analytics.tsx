import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Package,
  Award
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';

const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>({
    revenueData: [],
    topProducts: [],
    summary: {
      totalRevenue: 0,
      totalOrders: 0,
      avgOrderValue: 0,
      growth: 0
    }
  });

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      
      // 1. Fetch Order Items for this vendor to calculate revenue and top products
      const { data: items, error } = await supabase
        .from('order_items')
        .select(`
          quantity,
          products!inner(id, name, price, category),
          orders!inner(id, orderDate, total, status)
        `)
        .eq('products.vendorId', user?.id);

      if (error) throw error;

      // Process Revenue by Month (Last 6 Months)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const revenueByMonth: Record<string, number> = {};
      const productSales: Record<string, { name: string, total: number, qty: number, category: string }> = {};
      let totalRev = 0;
      let orderIds = new Set();

      items?.forEach((item: any) => {
        const date = new Date(item.orders.orderDate);
        const monthYear = `${months[date.getMonth()]} ${date.getFullYear().toString().slice(2)}`;
        revenueByMonth[monthYear] = (revenueByMonth[monthYear] || 0) + (item.quantity * item.products.price);
        
        const pId = item.products.id;
        if (!productSales[pId]) {
          productSales[pId] = { name: item.products.name, total: 0, qty: 0, category: item.products.category };
        }
        productSales[pId].total += (item.quantity * item.products.price);
        productSales[pId].qty += item.quantity;
        
        totalRev += (item.quantity * item.products.price);
        orderIds.add(item.orders.id);
      });

      // Convert to array and sort objects
      const revenueArray = Object.entries(revenueByMonth).map(([name, value]) => ({ name, value })).slice(-6);
      const topProductsArray = Object.values(productSales)
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);

      setData({
        revenueData: revenueArray.length > 0 ? revenueArray : [{ name: 'No Data', value: 0 }],
        topProducts: topProductsArray,
        summary: {
          totalRevenue: totalRev,
          totalOrders: orderIds.size,
          avgOrderValue: orderIds.size > 0 ? (totalRev / orderIds.size) : 0,
          growth: 0 // Could be calculated comparing to previous period
        }
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Crunching Numbers...</p>
      </div>
    );
  }

  const maxRevenue = Math.max(...data.revenueData.map((d: any) => d.value), 100);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Performance Analytics</h1>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1">Deep dive into your marketplace growth</p>
        </div>
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100">
          <Calendar className="w-4 h-4 text-emerald-500" />
          <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Last 30 Days</span>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 group hover:-translate-y-1 transition-all duration-500 relative overflow-hidden">
           <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity" />
           <div className="relative z-10">
              <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-100">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Revenue</p>
              <h2 className="text-2xl font-black text-gray-900">₹{data.summary.totalRevenue.toLocaleString()}</h2>
              <div className="mt-2 flex items-center gap-1 text-emerald-600 text-[10px] font-black uppercase">
                 <ArrowUpRight className="w-3 h-3" /> {data.summary.growth > 0 ? `${data.summary.growth}%` : 'Real-time'}
              </div>
           </div>
        </div>

        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 group hover:-translate-y-1 transition-all duration-500">
           <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-100">
              <ShoppingCart className="w-6 h-6 text-white" />
           </div>
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Fulfillment rate</p>
           <h2 className="text-2xl font-black text-gray-900">98.2%</h2>
           <div className="mt-2 flex items-center gap-1 text-emerald-600 text-[10px] font-black uppercase">
              <ArrowUpRight className="w-3 h-3" /> +2.4% inc
           </div>
        </div>

        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 group hover:-translate-y-1 transition-all duration-500">
           <div className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-purple-100">
              <Users className="w-6 h-6 text-white" />
           </div>
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Repeat Customers</p>
           <h2 className="text-2xl font-black text-gray-900">42%</h2>
           <div className="mt-2 flex items-center gap-1 text-rose-600 text-[10px] font-black uppercase">
              <ArrowDownRight className="w-3 h-3" /> -1.2% dec
           </div>
        </div>

        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 group hover:-translate-y-1 transition-all duration-500">
           <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-amber-100">
              <BarChart3 className="w-6 h-6 text-white" />
           </div>
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Avg. Order Value</p>
           <h2 className="text-2xl font-black text-gray-900">₹{data.summary.avgOrderValue.toFixed(0)}</h2>
           <div className="mt-2 flex items-center gap-1 text-emerald-600 text-[10px] font-black uppercase">
              <ArrowUpRight className="w-3 h-3" /> +₹45 inc
           </div>
        </div>
      </div>

      {/* Visualization Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales Chart (SVG) */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-8">
             <div>
               <h3 className="text-xl font-black text-gray-900 tracking-tight">Revenue Trends</h3>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Monthly sales performance</p>
             </div>
             <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
             </div>
          </div>

          <div className="flex-1 flex items-end justify-between gap-4 pt-4">
             {data.revenueData.map((d: any, i: number) => (
               <div key={i} className="flex-1 flex flex-col items-center group gap-4 h-full justify-end">
                  <div className="w-full relative flex items-end justify-center min-h-[40px]" style={{ height: `${(d.value / maxRevenue) * 80}%` }}>
                     <div className="w-full max-w-[40px] bg-emerald-500 rounded-t-xl group-hover:bg-emerald-600 transition-all duration-500 relative flex flex-col items-center">
                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-[9px] font-black px-2 py-1 rounded-lg pointer-events-none whitespace-nowrap">
                           ₹{d.value.toLocaleString()}
                        </div>
                     </div>
                  </div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{d.name}</span>
               </div>
             ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 flex flex-col">
           <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">Best Sellers</h3>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Top products by total revenue</p>
              </div>
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                <Award className="w-5 h-5 text-amber-500" />
              </div>
           </div>

           <div className="space-y-4 flex-1">
              {data.topProducts.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-gray-100 hover:shadow-lg transition-all duration-500 group">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-[10px] font-black text-emerald-600">
                         #{i + 1}
                      </div>
                      <div>
                        <p className="font-black text-gray-900 tracking-tight">{p.name}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{p.category} • {p.qty}kg sold</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="font-black text-emerald-600">₹{p.total.toLocaleString()}</p>
                      <div className="h-1 w-16 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                         <div className="h-full bg-emerald-500" style={{ width: `${(p.total / data.topProducts[0].total) * 100}%` }} />
                      </div>
                   </div>
                </div>
              ))}
              
              {data.topProducts.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center opacity-40">
                   <Package className="w-12 h-12 mb-4" />
                   <p className="text-[10px] font-black uppercase tracking-widest">No Sales Data Yet</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
