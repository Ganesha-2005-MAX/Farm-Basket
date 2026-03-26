import React, { useState, useEffect } from 'react';
import { 
  Package, 
  AlertTriangle, 
  Search, 
  RefreshCcw,
  Plus,
  Minus,
  CheckCircle2,
  TrendingDown,
  Inbox,
  X
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { Product } from '../../utils/types';
import Toast from '../../components/Toast';

const Inventory: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchInventory();
    }
  }, [user]);

  const fetchInventory = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('vendorId', user?.id)
        .order('stock', { ascending: true });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setToast({ message: 'Failed to fetch inventory', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStockUpdate = async (productId: string, newStock: number) => {
    if (newStock < 0) return;
    try {
      setUpdatingId(productId);
      const { error } = await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', productId);

      if (error) throw error;
      
      setProducts(products.map(p => p.id === productId ? { ...p, stock: newStock } : p));
      setToast({ message: 'Stock updated', type: 'success' });
    } catch (error) {
      console.error('Error updating stock:', error);
      setToast({ message: 'Update failed', type: 'error' });
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockCount = products.filter(p => p.stock < 10).length;
  const outOfStockCount = products.filter(p => p.stock === 0).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Inventory Hub</h1>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1">High-density stock management</p>
        </div>
        <div className="flex items-center gap-3">
           <div className={`px-4 py-2 rounded-2xl border ${lowStockCount > 0 ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'} transition-all`}>
              <p className="text-[9px] font-black uppercase tracking-widest leading-none mb-1 text-inherit opacity-70">Low Stock items</p>
              <p className="text-sm font-black leading-none">{lowStockCount} Products</p>
           </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Stock (kg)</p>
              <p className="text-2xl font-black text-gray-900">{products.reduce((acc, p) => acc + p.stock, 0)}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
               <Package className="w-6 h-6 text-emerald-500" />
            </div>
         </div>
         <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Out of Stock</p>
              <p className="text-2xl font-black text-rose-500">{outOfStockCount}</p>
            </div>
            <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center">
               <Inbox className="w-6 h-6 text-rose-500" />
            </div>
         </div>
         <div className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Stock Value</p>
              <p className="text-2xl font-black text-emerald-600">₹{products.reduce((acc, p) => acc + (p.stock * p.price), 0).toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
               <TrendingDown className="w-6 h-6 text-emerald-500 rotate-180" />
            </div>
         </div>
      </div>

      {/* Quick Search */}
      <div className="flex items-center gap-4 bg-white p-4 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-50">
        <div className="flex-1 flex items-center gap-4 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 group focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:border-emerald-500 transition-all">
          <Search className="w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search harvest catalog..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-sm font-bold w-full placeholder:text-gray-400 uppercase tracking-widest"
          />
        </div>
        <button onClick={fetchInventory} className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-emerald-500 transition-all">
          <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product</th>
                  <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Current Stock</th>
                  <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Quick Update</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Last Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-bold">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <img src={p.image} alt="" className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                        <div>
                          <p className="text-gray-900 tracking-tight uppercase tracking-tight text-xs">{p.name}</p>
                          <p className="text-[9px] text-gray-400 uppercase tracking-widest">₹{p.price}/kg</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-center">
                       <span className={`text-sm font-black ${p.stock < 10 ? 'text-rose-500' : 'text-gray-900'}`}>{p.stock} kg</span>
                    </td>
                    <td className="px-6 py-6">
                       {p.stock === 0 ? (
                         <span className="bg-rose-50 text-rose-600 px-3 py-1.5 rounded-xl text-[9px] uppercase tracking-widest inline-flex items-center gap-1">
                           <X className="w-3 h-3" /> Out of stock
                         </span>
                       ) : p.stock < 10 ? (
                         <span className="bg-amber-50 text-amber-600 px-3 py-1.5 rounded-xl text-[9px] uppercase tracking-widest inline-flex items-center gap-1">
                           <AlertTriangle className="w-3 h-3" /> Low Stock
                         </span>
                       ) : (
                         <span className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-[9px] uppercase tracking-widest inline-flex items-center gap-1">
                           <CheckCircle2 className="w-3 h-3" /> In Stock
                         </span>
                       )}
                    </td>
                    <td className="px-6 py-6">
                       <div className="flex items-center justify-center gap-2">
                          <button 
                            disabled={updatingId === p.id}
                            onClick={() => handleStockUpdate(p.id, p.stock - 1)}
                            className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all active:scale-95 disabled:opacity-50"
                          >
                             <Minus className="w-4 h-4" />
                          </button>
                          <div className="w-14 text-center text-xs font-black text-gray-900">
                             {updatingId === p.id ? '...' : p.stock}
                          </div>
                          <button 
                            disabled={updatingId === p.id}
                            onClick={() => handleStockUpdate(p.id, p.stock + 1)}
                            className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 transition-all active:scale-95 disabled:opacity-50"
                          >
                             <Plus className="w-4 h-4" />
                          </button>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <p className="text-[10px] text-gray-400 uppercase tracking-widest">Just now</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;
