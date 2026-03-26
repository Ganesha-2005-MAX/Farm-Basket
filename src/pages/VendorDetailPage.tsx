import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, Share2, Heart, Award, Leaf, Truck, ShieldCheck, ChevronRight } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { Vendor, Product } from '../utils/types';

const VendorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchVendorAndProducts(id);
    }
  }, [id]);

  const fetchVendorAndProducts = async (vendorId: string) => {
    try {
      setLoading(true);
      // Fetch vendor
      const { data: vendorData, error: vendorError } = await supabase
        .from('vendors')
        .select('*')
        .eq('id', vendorId)
        .single();

      if (vendorError) throw vendorError;
      setVendor(vendorData);

      // Fetch products for this vendor
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('vendorId', vendorId);

      if (productsError) throw productsError;
      setProducts(productsData || []);
    } catch (error) {
      console.error('Error fetching vendor data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8 text-center">
        <div className="text-8xl mb-6">🏜️</div>
        <h2 className="text-3xl font-black text-gray-900 mb-4">Farmer Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-sm font-medium leading-relaxed">We couldn't find the farmer you're looking for. They might have moved or the link is broken.</p>
        <button onClick={() => navigate('/vendors')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-black px-8 py-4 rounded-2xl text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-200 transition-all active:scale-95">
          Browse All Farmers
        </button>
      </div>
    );
  }

  const displayProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 relative">
      {/* ─── FLOATING NAV ──────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-50 p-4 md:p-8 pointer-events-none">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-12 h-12 bg-white/80 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg pointer-events-auto hover:bg-white hover:scale-105 active:scale-95 transition-all text-gray-900">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <button className="w-12 h-12 bg-white/80 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg pointer-events-auto hover:bg-white hover:scale-105 active:scale-95 transition-all text-gray-900 border border-white/50">
              <Share2 className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsLiked(!isLiked)} 
              className={`w-12 h-12 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg pointer-events-auto hover:scale-105 active:scale-95 transition-all ${isLiked ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-white/80 text-gray-900 border-white/50 hover:bg-white'}`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* ─── HERO HEADER ───────────────────────────────── */}
      <div className="h-[40vh] md:h-[50vh] relative bg-gray-900">
        <img src={vendor.hero_image_url} alt={vendor.name} className="absolute inset-0 w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-end gap-8 relative z-10">
            <img src={vendor.profile_image_url} alt={vendor.name} className="w-32 h-32 md:w-40 md:h-40 rounded-full border-8 border-gray-900 shadow-2xl bg-white" />
            <div className="flex-1 mb-2">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest mb-4">
                <ShieldCheck className="w-4 h-4" /> {vendor.badge}
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-3">{vendor.name}</h1>
              <div className="flex flex-wrap items-center gap-4 text-white/80 font-medium text-sm md:text-base">
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-emerald-400" /> {vendor.location}</span>
                <span className="opacity-50">•</span>
                <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-400 fill-current" /> {vendor.rating} (1,240 Reviews)</span>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-[2.5rem] p-6 text-white text-center">
               <div>
                  <div className="text-3xl font-black">{vendor.rating}</div>
                  <div className="text-[9px] uppercase tracking-widest text-white/60 font-black mt-1">Rating</div>
               </div>
               <div className="w-px h-10 bg-white/20"></div>
               <div>
                  <div className="text-3xl font-black">12k</div>
                  <div className="text-[9px] uppercase tracking-widest text-white/60 font-black mt-1">Orders</div>
               </div>
               <div className="w-px h-10 bg-white/20"></div>
               <div>
                  <div className="text-3xl font-black">5</div>
                  <div className="text-[9px] uppercase tracking-widest text-white/60 font-black mt-1">Years</div>
               </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          
          {/* ─── LEFT COLUMN: DETAILS & STORY ────────────── */}
          <div className="flex-1 space-y-8 md:space-y-12">
            
            {/* Story Section */}
            <section className="bg-white rounded-[3rem] p-8 md:p-12 border border-gray-100 shadow-xl shadow-gray-200/40">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-2xl">📖</div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900">The Farm Story</h3>
                  <div className="text-[10px] uppercase font-black tracking-widest text-gray-400 mt-1">About {vendor.name}</div>
                </div>
              </div>
              <p className="text-gray-600 font-medium leading-relaxed text-lg mb-6">
                "{vendor.story}"
              </p>
              <p className="text-gray-600 leading-relaxed font-medium">
                By choosing our produce, you are directly supporting sustainable agriculture and local families. We take immense pride in every harvest, ensuring that only the absolute freshest, highest-quality items make it from our fields to your kitchen table.
              </p>
            </section>

            {/* Farm Highlights */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               {[
                 { icon: <Leaf className="w-6 h-6" />, title: 'Eco-Friendly', desc: 'Sustainable practices that protect the earth.', colorClass: 'bg-emerald-50 border-emerald-100', iconClass: 'bg-emerald-100 text-emerald-600' },
                 { icon: <Award className="w-6 h-6" />, title: 'Premium Quality', desc: 'Hand-sorted for perfection.', colorClass: 'bg-amber-50 border-amber-100', iconClass: 'bg-amber-100 text-amber-600' },
                 { icon: <Truck className="w-6 h-6" />, title: 'Direct to You', desc: 'Harvested directly before shipping.', colorClass: 'bg-blue-50 border-blue-100', iconClass: 'bg-blue-100 text-blue-600' }
               ].map(highlight => (
                 <div key={highlight.title} className={`${highlight.colorClass} border rounded-[2rem] p-6 text-center sm:text-left hover:-translate-y-1 transition-transform`}>
                    <div className={`w-12 h-12 ${highlight.iconClass} rounded-[1.2rem] flex items-center justify-center mb-4 mx-auto sm:mx-0`}>
                      {highlight.icon}
                    </div>
                    <h4 className="font-black text-gray-900 mb-2">{highlight.title}</h4>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-bold uppercase tracking-wide">{highlight.desc}</p>
                 </div>
               ))}
            </section>
          </div>

          {/* ─── RIGHT COLUMN: FEATURED PRODUCTS ─────────── */}
          <div className="lg:w-[400px] shrink-0">
            <div className="bg-gray-900 rounded-[3rem] p-8 md:p-10 border border-gray-800 relative xl:sticky xl:top-32 overflow-hidden group shadow-2xl">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-emerald-500/20 blur-[50px] rounded-full mix-blend-screen pointer-events-none group-hover:scale-150 transition-transform duration-700"></div>
              <div className="flex items-center justify-between mb-8 relative z-10">
                <div>
                  <h3 className="text-2xl font-black text-white">Fresh Harvest</h3>
                  <div className="text-[10px] uppercase font-black tracking-widest text-emerald-400 mt-1">From {vendor.name}</div>
                </div>
                <button onClick={() => navigate('/products')} className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 relative z-10">
                {displayProducts.map(product => (
                  <div key={product.id} onClick={() => navigate(`/product/${product.id}`)} className="flex items-center gap-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-3 cursor-pointer transition-colors group/item backdrop-blur-sm">
                    <img src={product.image} alt={product.name} className="w-16 h-16 rounded-xl object-cover bg-gray-800" />
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-white truncate text-base mb-1 group-hover/item:text-emerald-400 transition-colors">{product.name}</div>
                      <div className="text-xs text-white/60 font-medium">₹{product.price}/kg</div>
                    </div>
                    <div className="shrink-0 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold pb-0.5 group-hover/item:scale-110 shadow-lg shadow-emerald-500/20 transition-transform">
                      +
                    </div>
                  </div>
                ))}
              </div>
              
              <button onClick={() => navigate('/products')} className="w-full mt-8 py-4 rounded-xl border-2 border-dashed border-white/20 text-white font-black text-[10px] uppercase tracking-widest hover:bg-white/5 hover:border-white/40 transition-all z-10 relative">
                View All {vendor.specialty}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default VendorDetailPage;
