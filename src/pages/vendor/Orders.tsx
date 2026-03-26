import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Search, 
  Clock, 
  CheckCircle2, 
  Truck, 
  Filter, 
  ArrowUpRight,
  Mail,
  MapPin,
  ShoppingCart
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';

const Orders: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      // Fetch order items for this vendor
      const { data: items, error } = await supabase
        .from('order_items')
        .select(`
          id,
          quantity,
          products!inner(*),
          orders!inner(*)
        `)
        .eq('products.vendorId', user?.id)
        .order('orders(orderDate)', { ascending: false });

      if (error) throw error;

      // Group by order ID
      const orderGroups = new Map();
      items?.forEach((item: any) => {
        const orderId = item.orders.id;
        if (!orderGroups.has(orderId)) {
          orderGroups.set(orderId, {
            ...item.orders,
            items: []
          });
        }
        orderGroups.get(orderId).items.push(item);
      });

      setOrders(Array.from(orderGroups.values()));
    } catch (error) {
      console.error('Error fetching orders:', error);
      setToast({ message: 'Failed to fetch orders', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      setToast({ message: `Order marked as ${newStatus}`, type: 'success' });
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      setToast({ message: 'Failed to update status', type: 'error' });
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const base = "px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-1.5";
    switch (status) {
      case 'pending': return `${base} bg-amber-50 text-amber-600`;
      case 'confirmed': return `${base} bg-blue-50 text-blue-600`;
      case 'shipped': return `${base} bg-purple-50 text-purple-600`;
      case 'delivered': return `${base} bg-emerald-50 text-emerald-600`;
      default: return `${base} bg-gray-50 text-gray-500`;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Order Fulfilment</h1>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1">Track and manage your marketplace sales</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-gray-100">
          <Clock className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-black text-gray-600 uppercase tracking-widest">Live Updates</span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-50 flex flex-col md:flex-row gap-4">
        <div className="flex-1 flex items-center gap-4 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 group focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:border-emerald-500 transition-all">
          <Search className="w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search Order ID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-sm font-bold w-full placeholder:text-gray-400 uppercase tracking-widest"
          />
        </div>
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-400 ml-2" />
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['all', 'pending', 'confirmed', 'shipped', 'delivered'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  statusFilter === status 
                    ? 'bg-emerald-500 text-white shadow-md' 
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Loading Orders...</p>
          </div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 overflow-hidden group hover:-translate-y-1 transition-all duration-500">
              {/* Order Header */}
              <div className="px-8 py-6 border-b border-gray-50 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shadow-sm group-hover:scale-105 transition-transform">
                    <Package className="w-7 h-7 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900 tracking-tight">Order #{order.id.slice(0, 8).toUpperCase()}</h3>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(order.orderDate).toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none mb-1">Total Amount</p>
                    <p className="text-lg font-black text-emerald-600 leading-none">₹{order.total}</p>
                  </div>
                  <span className={getStatusBadge(order.status)}>
                    {order.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                    {order.status === 'confirmed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {order.status === 'shipped' && <Truck className="w-3.5 h-3.5" />}
                    {order.status === 'delivered' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Content */}
              <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Items */}
                <div className="lg:col-span-2 space-y-4">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Ordered Items</h4>
                  {order.items.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100/50">
                      <div className="flex items-center gap-4">
                        <img src={item.products.image} className="w-12 h-12 rounded-xl object-cover shadow-sm" alt="" />
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{item.products.name}</p>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Qty: {item.quantity} kg</p>
                        </div>
                      </div>
                      <p className="font-black text-gray-900">₹{item.quantity * item.products.price}</p>
                    </div>
                  ))}
                </div>

                {/* Tracking & Actions */}
                <div className="space-y-6">
                  <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100/50 space-y-4">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Quick Actions</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {order.status === 'pending' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'confirmed')}
                          className="col-span-2 bg-emerald-500 hover:bg-emerald-600 text-white p-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-100 transition-all active:scale-95"
                        >
                          Confirm Order
                        </button>
                      )}
                      {order.status === 'confirmed' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'shipped')}
                          className="col-span-2 bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-blue-100 transition-all active:scale-95"
                        >
                          Mark as Shipped
                        </button>
                      )}
                      {order.status === 'shipped' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'delivered')}
                          className="col-span-2 bg-purple-500 hover:bg-purple-600 text-white p-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-purple-100 transition-all active:scale-95"
                        >
                          Mark as Delivered
                        </button>
                      )}
                      <button className="flex items-center justify-center gap-2 p-3 bg-white border border-gray-100 rounded-xl text-gray-500 hover:bg-gray-50 transition-all group">
                         <Mail className="w-4 h-4" />
                         <span className="text-[9px] font-black uppercase tracking-widest">Message</span>
                      </button>
                      <button className="flex items-center justify-center gap-2 p-3 bg-white border border-gray-100 rounded-xl text-gray-500 hover:bg-gray-50 transition-all">
                         <MapPin className="w-4 h-4" />
                         <span className="text-[9px] font-black uppercase tracking-widest">Track</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest leading-none mb-1">Earned Points</p>
                      <p className="text-sm font-black text-emerald-600 leading-none">+{(order.total / 10).toFixed(0)} Points</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-32 flex flex-col items-center text-center px-8 bg-white rounded-[3rem] shadow-xl shadow-gray-200/50 border border-gray-50">
            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mb-6">
              <ShoppingCart className="w-10 h-10 text-gray-200" />
            </div>
            <h3 className="text-xl font-black text-gray-900 tracking-tight mb-2 uppercase tracking-widest">No Orders Yet</h3>
            <p className="text-gray-400 text-sm max-w-xs uppercase tracking-widest font-bold">Your products haven't been ordered recently. Try updating your inventory or prices!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
