import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  Eye,
  Image as ImageIcon,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Upload,
  AlertCircle
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { Product } from '../../utils/types';
import Toast from '../../components/Toast';

const Products: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('vendorId', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setToast({ message: 'Failed to fetch products', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${user?.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file);

    if (uploadError) {
      // If bucket doesn't exist, this might fail. Fallback to public folder or error
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      setIsSaving(true);
      let imageUrl = editingProduct.image;

      if (imageFile) {
        try {
          imageUrl = await uploadImage(imageFile);
        } catch (err) {
          console.warn('Storage upload failed, using preview as base64 (fallback):', err);
          imageUrl = imagePreview || editingProduct.image;
        }
      }

      const productData = {
        ...editingProduct,
        image: imageUrl,
        vendorId: user?.id,
        price: Number(editingProduct.price),
        stock: Number(editingProduct.stock),
        freshness: Number(editingProduct.freshness) || 100,
      };

      if (editingProduct.id) {
        // Update
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
        if (error) throw error;
        setToast({ message: 'Product updated successfully', type: 'success' });
      } else {
        // Create
        const { error } = await supabase
          .from('products')
          .insert([productData]);
        if (error) throw error;
        setToast({ message: 'Product created successfully', type: 'success' });
      }

      setShowModal(false);
      setEditingProduct(null);
      setImageFile(null);
      setImagePreview(null);
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      setToast({ message: 'Failed to save product', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setToast({ message: 'Product deleted', type: 'success' });
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      setToast({ message: 'Failed to delete product', type: 'error' });
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Product Management</h1>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1">Manage your inventory and pricing</p>
        </div>
        <button 
          onClick={() => {
            setEditingProduct({ inSeason: true, is_active: true });
            setImagePreview(null);
            setShowModal(true);
          }}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-emerald-200 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-50 flex flex-col md:flex-row gap-4">
        <div className="flex-1 flex items-center gap-4 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 group focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:border-emerald-500 transition-all">
          <Search className="w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-sm font-bold w-full placeholder:text-gray-400 uppercase tracking-widest"
          />
        </div>
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-400 ml-2" />
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  filterCategory === cat 
                    ? 'bg-emerald-500 text-white shadow-md' 
                    : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-50 overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fetching Products...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product Info</th>
                  <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Pricing & Stock</th>
                  <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                  <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Freshness</th>
                  <th className="px-6 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-md group-hover:scale-105 transition-transform">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-black text-gray-900 tracking-tight">{p.name}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> {p.origin}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <p className="font-black text-emerald-600 text-sm">₹{p.price}/kg</p>
                      <p className={`text-[10px] font-black uppercase tracking-widest ${p.stock < 10 ? 'text-rose-500' : 'text-gray-400'}`}>
                        {p.stock} kg in stock
                      </p>
                    </td>
                    <td className="px-6 py-6 uppercase tracking-widest">
                       <span className="text-[10px] font-black text-gray-500 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-widest">{p.category}</span>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 w-16 bg-gray-100 rounded-full overflow-hidden">
                           <div className={`h-full ${p.freshness > 90 ? 'bg-emerald-500' : p.freshness > 70 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${p.freshness}%` }} />
                        </div>
                        <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{p.freshness}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                       <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${p.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
                         <span className={`w-1.5 h-1.5 rounded-full ${p.is_active ? 'bg-emerald-600 animate-pulse' : 'bg-gray-400'}`} />
                         {p.is_active ? 'Active' : 'Draft'}
                       </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                         <button 
                           onClick={() => {
                             setEditingProduct(p);
                             setImagePreview(p.image);
                             setShowModal(true);
                           }}
                           className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 transition-all"
                         >
                           <Edit3 className="w-4 h-4" />
                         </button>
                         <button 
                           onClick={() => handleDeleteProduct(p.id)}
                           className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-32 flex flex-col items-center text-center px-8">
            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mb-6">
              <Package className="w-10 h-10 text-gray-200" />
            </div>
            <h3 className="text-xl font-black text-gray-900 tracking-tight mb-2 uppercase tracking-widest">No Products Found</h3>
            <p className="text-gray-400 text-sm max-w-xs uppercase tracking-widest font-bold">Start growing your marketplace presence by adding your first product.</p>
          </div>
        )}
      </div>

      {/* Modal - Add/Edit Product */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowModal(false)} />
          <div className="relative bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-500 flex flex-col max-h-[90vh]">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase tracking-tight">
                    {editingProduct?.id ? 'Edit Product' : 'Add New Product'}
                  </h2>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fill in the harvest details below</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-gray-900 transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {/* Image Upload Area */}
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Product Media</label>
                    <div className="relative aspect-square rounded-[2rem] border-4 border-dashed border-gray-100 bg-gray-50 overflow-hidden group">
                       {imagePreview ? (
                         <>
                           <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button 
                                type="button"
                                onClick={() => document.getElementById('image-upload')?.click()}
                                className="bg-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest text-gray-900 shadow-xl"
                              >
                                Change Image
                              </button>
                           </div>
                         </>
                       ) : (
                         <button 
                           type="button"
                           onClick={() => document.getElementById('image-upload')?.click()}
                           className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 gap-4 hover:bg-gray-100 transition-colors"
                         >
                           <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center">
                             <Upload className="w-8 h-8" />
                           </div>
                           <span className="text-[10px] font-black uppercase tracking-widest">Drop Product Image</span>
                         </button>
                       )}
                       <input 
                         id="image-upload" 
                         type="file" 
                         accept="image/*" 
                         className="hidden" 
                         onChange={handleImageChange}
                       />
                    </div>
                 </div>

                 {/* Form Fields */}
                 <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Product Name</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 px-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                        placeholder="e.g. Alphonso Mango"
                        value={editingProduct?.name || ''}
                        onChange={(e) => setEditingProduct({...editingProduct!, name: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Price (₹/kg)</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 px-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                          placeholder="299"
                          value={editingProduct?.price || ''}
                          onChange={(e) => setEditingProduct({...editingProduct!, price: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Stock (kg)</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 px-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                          placeholder="50"
                          value={editingProduct?.stock || ''}
                          onChange={(e) => setEditingProduct({...editingProduct!, stock: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Category</label>
                      <select 
                        required
                        className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 px-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                        value={editingProduct?.category || ''}
                        onChange={(e) => setEditingProduct({...editingProduct!, category: e.target.value})}
                      >
                        <option value="">Select Category</option>
                        <option value="Mangoes">Mangoes</option>
                        <option value="Berries">Berries</option>
                        <option value="Citruses">Citruses</option>
                        <option value="Melons">Melons</option>
                        <option value="Exotic">Exotic</option>
                        <option value="Apples">Apples</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Origin</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 px-6 font-black text-sm uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                        placeholder="e.g. Ratnagiri, MH"
                        value={editingProduct?.origin || ''}
                        onChange={(e) => setEditingProduct({...editingProduct!, origin: e.target.value})}
                      />
                    </div>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Description</label>
                    <textarea 
                      rows={3}
                      className="w-full bg-gray-50 border-gray-100 rounded-2xl py-4 px-6 font-bold text-sm focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                      placeholder="Tell customers about your harvest..."
                      value={editingProduct?.description || ''}
                      onChange={(e) => setEditingProduct({...editingProduct!, description: e.target.value})}
                    />
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest uppercase tracking-widest">Available Now</span>
                      <button 
                        type="button" 
                        onClick={() => setEditingProduct({...editingProduct!, is_active: !editingProduct?.is_active})}
                        className={`w-12 h-6 rounded-full transition-all relative ${editingProduct?.is_active ? 'bg-emerald-500' : 'bg-gray-300'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${editingProduct?.is_active ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest uppercase tracking-widest">In Season</span>
                      <button 
                        type="button" 
                        onClick={() => setEditingProduct({...editingProduct!, inSeason: !editingProduct?.inSeason})}
                        className={`w-12 h-6 rounded-full transition-all relative ${editingProduct?.inSeason ? 'bg-emerald-500' : 'bg-gray-300'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${editingProduct?.inSeason ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest uppercase tracking-widest">Hot Deal</span>
                      <button 
                        type="button" 
                        onClick={() => setEditingProduct({...editingProduct!, is_hot: !editingProduct?.is_hot})}
                        className={`w-12 h-6 rounded-full transition-all relative ${editingProduct?.is_hot ? 'bg-orange-500' : 'bg-gray-300'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${editingProduct?.is_hot ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                 </div>
              </div>

              <div className="pt-8 flex gap-4 bg-white sticky bottom-0 border-t border-gray-100 mt-auto">
                 <button 
                   type="submit" 
                   disabled={isSaving}
                   className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-xl shadow-emerald-200 active:scale-95 disabled:opacity-50"
                 >
                   {isSaving ? 'Saving Product...' : (editingProduct?.id ? 'Update Product' : 'Create Product')}
                 </button>
                 <button 
                   type="button" 
                   onClick={() => setShowModal(false)}
                   className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-500 py-5 rounded-2xl font-black uppercase text-xs tracking-widest transition-all active:scale-95"
                 >
                   Cancel
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
