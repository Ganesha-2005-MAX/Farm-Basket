import React, { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, Truck, MapPin, Calendar, ArrowRight, RotateCcw, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';

const OrderPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (
              *,
              products (
                name,
                image
              )
            )
          `)
          .eq('userId', user.id)
          .order('orderDate', { ascending: false });

        if (error) throw error;
        
        // Transform data to match UI expectations if needed
        const transformedOrders = data.map(order => ({
          ...order,
          date: order.orderDate,
          items: order.order_items.map((item: any) => ({
            name: item.products.name,
            quantity: item.quantity,
            price: item.price || 100, // Fallback price
            image: item.products.image
          })),
          emoji: order.order_items[0]?.products?.name?.toLowerCase().includes('berry') ? '🍓' : '🥭' // Dynamic emoji fallback
        }));

        setOrders(transformedOrders);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  const statusConfig: Record<string, { icon: React.ReactNode; label: string; color: string; bg: string; border: string; track: number }> = {
    delivered: {
      icon: <CheckCircle className="w-5 h-5" />,
      label: 'Delivered',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      track: 4,
    },
    shipped: {
      icon: <Truck className="w-5 h-5" />,
      label: 'Out for Delivery',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
      track: 3,
    },
    confirmed: {
      icon: <Package className="w-5 h-5" />,
      label: 'Confirmed',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      track: 2,
    },
  };

  const trackSteps = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 md:pb-12 font-sans overflow-x-hidden">
      {/* Decorative background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[35%] h-[35%] bg-emerald-50/60 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-blue-50/50 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">

        {/* Header */}
        <div className="mb-10">
          <div className="inline-block bg-emerald-50 text-emerald-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest mb-3 border border-emerald-100">
            📦 My Orders
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Order History</h1>
          <p className="text-gray-400 font-medium mt-1">Track your fresh deliveries</p>
        </div>

        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-32 space-y-4">
            <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
            <p className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] animate-pulse">Fetching Orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center bg-white/70 backdrop-blur-xl rounded-[3rem] p-20 border border-white shadow-xl">
            <div className="text-7xl mb-6">📦</div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">No Orders Yet</h2>
            <p className="text-gray-400 font-medium mb-8">Your order history will appear here once you shop.</p>
            <button onClick={() => navigate('/products')} className="bg-emerald-500 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200">
              Start Shopping →
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order: any) => {
              const cfg = statusConfig[order.status] ?? statusConfig['confirmed'];
              const dateStr = new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
              const deliveryStr = new Date(order.deliveryDate || order.estimatedDelivery || '').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

              return (
                <div key={order.id} className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] border border-white shadow-lg shadow-gray-200/30 overflow-hidden hover:shadow-xl hover:shadow-emerald-100/30 transition-all duration-500 group">

                  {/* Order Header */}
                  <div className={`px-8 pt-8 pb-6 flex flex-col md:flex-row md:items-start justify-between gap-5`}>
                    <div className="flex items-center gap-5">
                      {/* Emoji avatar */}
                      <div className="w-16 h-16 bg-gray-50 rounded-[1.5rem] flex items-center justify-center text-4xl border border-gray-100 shadow-inner shrink-0">
                        {order.emoji}
                      </div>
                      <div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{order.id}</div>
                        <h3 className="text-xl font-black text-gray-900 group-hover:text-emerald-700 transition-colors">
                          {order.items.map((i: any) => i.name).join(', ')}
                        </h3>
                        <div className="flex items-center gap-4 mt-1.5">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-gray-400">
                            <Calendar className="w-3 h-3" /> {dateStr}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] font-bold text-gray-400">
                            <MapPin className="w-3 h-3" /> {order.deliveryAddress?.split(',')[1]?.trim() || 'Location TBD'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="text-3xl font-black text-gray-900">₹{Number(order.total).toFixed(0)}</div>
                      <div className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
                        {cfg.icon}
                        {cfg.label}
                      </div>
                    </div>
                  </div>

                  {/* Progress tracker */}
                  <div className="px-8 pb-6">
                    <div className="relative flex items-center justify-between">
                      {/* Track line */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 h-0.5 bg-gray-100 z-0" />
                      <div
                        className="absolute top-3.5 left-3.5 h-0.5 bg-emerald-500 z-0 transition-all duration-700"
                        style={{ width: `${((cfg.track - 1) / (trackSteps.length - 1)) * 100}%` }}
                      />
                      {trackSteps.map((step, i) => (
                        <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                          <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                            i < cfg.track
                              ? 'bg-emerald-500 border-emerald-500 shadow-md shadow-emerald-200'
                              : 'bg-white border-gray-200'
                          }`}>
                            {i < cfg.track && <CheckCircle className="w-3.5 h-3.5 text-white fill-white" />}
                          </div>
                          <div className={`text-[8px] font-black uppercase tracking-widest ${i < cfg.track ? 'text-emerald-600' : 'text-gray-300'}`}>{step}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="px-8 pb-6">
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                      {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
                    </div>
                    <div className="space-y-2">
                      {order.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between bg-gray-50/80 rounded-2xl px-4 py-3 border border-gray-100">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-xl border border-gray-100 flex items-center justify-center">
                              <Package className="w-4 h-4 text-gray-300" />
                            </div>
                            <div>
                              <div className="font-black text-gray-900 text-sm">{item.name}</div>
                              <div className="text-[9px] font-bold text-gray-400">Qty: {item.quantity} kg</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-black text-gray-900 text-sm">₹{Number(item.price * item.quantity).toFixed(2)}</div>
                            <div className="text-[9px] font-bold text-gray-400">₹{item.price}/kg</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="px-8 py-5 bg-gray-50/50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                      <Clock className="w-3.5 h-3.5" />
                      {order.status === 'delivered' ? `Delivered on ${deliveryStr}` : `Est. delivery: ${deliveryStr}`}
                    </div>
                    <div className="flex items-center gap-2">
                      {order.status === 'delivered' && (
                        <>
                          <button className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all">
                            <Star className="w-3.5 h-3.5" /> Rate
                          </button>
                          <button className="flex items-center gap-1.5 bg-[#0f172a] text-white px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-600 transition-all">
                            <RotateCcw className="w-3.5 h-3.5" /> Reorder
                          </button>
                        </>
                      )}
                      {order.status === 'shipped' && (
                        <button className="flex items-center gap-1.5 bg-blue-500 text-white px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all">
                          <Truck className="w-3.5 h-3.5" /> Track Package <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {order.status === 'confirmed' && (
                        <button className="flex items-center gap-1.5 bg-amber-50 text-amber-600 border border-amber-100 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest">
                          <Package className="w-3.5 h-3.5" /> Being Packed...
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderPage;