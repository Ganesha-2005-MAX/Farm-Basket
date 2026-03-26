import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Share2, ShoppingCart, Minus, Plus, Star, MapPin, Calendar, Leaf, Award, Info, Package, Truck, Shield } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Product } from '../utils/types';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../hooks/useFavorites';
import Toast from '../components/Toast';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('benefits');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { isLiked, toggleFavorite, loading: favLoading } = useFavorites(id);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setProduct(data as Product);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] animate-pulse">Loading Details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-center bg-white/70 backdrop-blur-xl rounded-[3rem] p-16 shadow-2xl border border-white">
          <div className="text-7xl mb-6">🍎</div>
          <h2 className="text-3xl font-black text-gray-900 mb-4">Product Not Found</h2>
          <button onClick={() => navigate('/products')} className="bg-emerald-500 hover:bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-200">
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setToast({ message: `${quantity}kg of ${product.name} added to cart!`, type: 'success' });
  };

  const freshColor = product.freshness >= 90
    ? 'text-emerald-600 bg-emerald-50 border-emerald-100'
    : product.freshness >= 70
      ? 'text-amber-600 bg-amber-50 border-amber-100'
      : 'text-red-600 bg-red-50 border-red-100';

  const tabs = [
    { id: 'benefits', label: 'Benefits', icon: Heart },
    { id: 'nutrition', label: 'Nutrition', icon: Award },
    { id: 'usage', label: 'Usage', icon: Leaf },
    { id: 'details', label: 'Details', icon: Info },
  ];

  const deliveryFeatures = [
    { icon: <Truck className="w-5 h-5" />, label: 'Express Delivery', sub: 'Within 4 hours' },
    { icon: <Shield className="w-5 h-5" />, label: 'Quality Assured', sub: '100% fresh guarantee' },
    { icon: <Package className="w-5 h-5" />, label: 'Safe Packaging', sub: 'Eco-friendly boxes' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 md:pb-12 font-sans overflow-x-hidden">
      {/* Decorative orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-50/60 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-blue-50/50 rounded-full blur-[100px]" />
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">

        {/* Back nav */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-emerald-600 transition-colors mb-10 group"
        >
          <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md border border-gray-100 group-hover:bg-emerald-500 group-hover:text-white transition-all">
            <ArrowLeft className="w-4 h-4" />
          </div>
          <span className="font-black text-sm uppercase tracking-widest">Back</span>
        </button>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 mb-14">

          {/* ── Image ── */}
          <div className="space-y-4">
            <div className="relative group rounded-[3rem] overflow-hidden bg-gray-50 aspect-square sm:aspect-auto sm:h-[540px] flex items-center justify-center border border-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
              {!imageLoaded && !imageError && (
                <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-white to-gray-100 animate-pulse" />
              )}
              {!imageError ? (
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageError(true)}
                  className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <div className="text-8xl mb-4 grayscale opacity-30">🍎</div>
                  <h3 className="text-lg font-black text-gray-300 uppercase tracking-widest">Image Unavailable</h3>
                </div>
              )}

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

              {/* Badges – top row, always visible */}
              <div className="absolute top-5 left-5 right-5 flex flex-wrap gap-2 z-10">
                {product.inSeason && (
                  <div className="bg-emerald-500 text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                    In Season
                  </div>
                )}
                <div className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border ${freshColor}`}>
                  {product.freshness}% Fresh
                </div>
                <div className="bg-white/90 backdrop-blur-sm text-gray-700 text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-1 shadow-sm border border-white/50">
                  <Calendar className="w-3 h-3 text-emerald-500" /> {product.season}
                </div>
              </div>

              {/* Like button */}
              <button
                onClick={toggleFavorite}
                disabled={favLoading}
                className={`absolute bottom-5 right-5 z-10 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 active:scale-90 ${isLiked ? 'bg-rose-500 text-white' : 'bg-white/90 text-gray-400 hover:text-rose-500'}`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-white' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {deliveryFeatures.map((f) => (
                <div key={f.label} className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm flex flex-col items-center text-center gap-3 hover:shadow-md transition-all">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500">{f.icon}</div>
                  <div className="text-[11px] font-black text-gray-900 leading-tight">{f.label}</div>
                  <div className="text-[10px] font-bold text-gray-400">{f.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Product Info ── */}
          <div className="flex flex-col gap-6">
            {/* Category + Name */}
            <div>
              <div className="inline-block bg-emerald-50 text-emerald-600 text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest mb-3 border border-emerald-100">
                {product.category}
              </div>
              <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-tight mb-3">{product.name}</h1>
              <p className="text-gray-500 text-base leading-relaxed font-medium">{product.description}</p>
            </div>

            {/* Rating row */}
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < 4 ? 'text-amber-400 fill-current' : 'text-gray-200 fill-current'}`} />
                ))}
                <span className="ml-1.5 text-xs font-black text-amber-600">4.8</span>
              </div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">124 Reviews</span>
            </div>

            {/* Price */}
            <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Price per kg</div>
                <div className="text-5xl font-black text-gray-900">₹{product.price}<span className="text-base font-bold text-gray-400">/kg</span></div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Stock</div>
                <div className="text-2xl font-black text-emerald-600">{product.stock} kg</div>
                <div className="text-[9px] font-black text-gray-400 uppercase">Available</div>
              </div>
            </div>

            {/* Details tiles */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center shrink-0"><MapPin className="w-4 h-4 text-emerald-500" /></div>
                <div>
                  <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Origin</div>
                  <div className="text-sm font-black text-gray-900">{product.origin}</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center shrink-0"><Calendar className="w-4 h-4 text-emerald-500" /></div>
                <div>
                  <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Harvested</div>
                  <div className="text-sm font-black text-gray-900">{new Date(product.harvestDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                </div>
              </div>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Select Quantity (kg)</label>
              <div className="flex items-center gap-4 bg-white rounded-2xl p-2 border border-gray-100 shadow-sm w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 bg-gray-50 hover:bg-gray-100 rounded-xl flex items-center justify-center border border-gray-100 transition-all active:scale-90 font-black text-gray-700"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-2xl font-black text-gray-900 w-10 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-11 h-11 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl flex items-center justify-center border border-emerald-400 transition-all active:scale-90 shadow-md shadow-emerald-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-2 text-xs font-bold text-gray-400">
                Total: <span className="text-emerald-600 font-black text-base">₹{Number(product.price * quantity).toFixed(2)}</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleAddToCart}
                className="w-full bg-[#0f172a] hover:bg-emerald-600 text-white font-black py-6 rounded-[1.75rem] transition-all duration-500 flex items-center justify-center gap-4 shadow-2xl shadow-gray-300 hover:shadow-emerald-200 active:scale-[0.98] group"
              >
                <ShoppingCart className="w-6 h-6 group-hover:animate-bounce" />
                <span className="uppercase tracking-widest text-sm">Add {quantity}kg to Basket</span>
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={toggleFavorite}
                  disabled={favLoading}
                  className={`flex items-center justify-center gap-2 py-4 rounded-2xl border font-black text-sm transition-all ${isLiked ? 'bg-rose-50 text-rose-500 border-rose-100' : 'bg-white border-gray-100 text-gray-500 hover:border-rose-100 hover:text-rose-500'}`}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-500' : ''}`} /> {isLiked ? 'Saved' : 'Save'}
                </button>
                <button className="flex items-center justify-center gap-2 py-4 rounded-2xl border border-gray-100 bg-white text-gray-500 hover:border-emerald-100 hover:text-emerald-500 font-black text-sm transition-all">
                  <Share2 className="w-5 h-5" /> Share
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Info Tabs ── */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[3rem] border border-white shadow-xl shadow-gray-200/30 overflow-hidden">
          {/* Tab Nav */}
          <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-8 py-5 font-black text-xs uppercase tracking-widest whitespace-nowrap transition-all border-b-2 ${activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-600 bg-emerald-50/50'
                    : 'border-transparent text-gray-400 hover:text-gray-700 hover:bg-gray-50/50'
                  }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-10">
            {activeTab === 'benefits' && (
              <div>
                <h3 className="text-2xl font-black text-gray-900 mb-6">Health Benefits</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {product.healthBenefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-4 bg-emerald-50/50 rounded-2xl p-4 border border-emerald-50">
                      <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                        <Heart className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-gray-700 font-medium leading-relaxed text-sm">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'nutrition' && (
              <div>
                <h3 className="text-2xl font-black text-gray-900 mb-6">Nutritional Values <span className="text-sm font-bold text-gray-400">(per 100g)</span></h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {Object.entries(product.nutritionalValues).map(([key, value]) => (
                    <div key={key} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-center hover:shadow-md hover:border-emerald-100 transition-all">
                      <div className="text-3xl font-black text-emerald-600 mb-1">{value}</div>
                      <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                        {key === 'vitaminC' ? 'Vit. C (mg)' : `${key}${key === 'calories' ? '' : ' (g)'}`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'usage' && (
              <div>
                <h3 className="text-2xl font-black text-gray-900 mb-6">Usage Ideas</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {product.usageIdeas.map((idea, i) => (
                    <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-100 transition-all group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-all">
                          <Leaf className="w-5 h-5 text-teal-500 group-hover:text-white" />
                        </div>
                        <span className="font-black text-gray-800 text-sm">{idea}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'details' && (
              <div>
                <h3 className="text-2xl font-black text-gray-900 mb-6">Product Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">General Information</h4>
                    {[
                      { label: 'Category', value: product.category },
                      { label: 'Stock', value: `${product.stock} kg available` },
                      { label: 'Seasonal', value: product.inSeason ? '✅ In Season' : '❌ Off-Season' },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between bg-gray-50 rounded-2xl px-5 py-3 border border-gray-100">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{row.label}</span>
                        <span className="text-sm font-black text-gray-900">{row.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Storage Tips</h4>
                    {['Refrigerate after purchase', 'Best within 5-7 days', 'Wash before eating', 'Keep away from sunlight'].map((tip) => (
                      <div key={tip} className="flex items-center gap-3 bg-blue-50/50 rounded-2xl px-5 py-3 border border-blue-50">
                        <span className="text-emerald-500">✓</span>
                        <span className="text-sm font-medium text-gray-700">{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;