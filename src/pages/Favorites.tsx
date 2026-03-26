import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Product } from '../utils/types';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react';

const Favorites: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!isAuthenticated || !user) return;

      try {
        setLoading(true);
        // Get favorite product IDs
        const { data: favData, error: favError } = await supabase
          .from('favorites')
          .select('productId')
          .eq('userId', user.id);

        if (favError) throw favError;

        if (favData && favData.length > 0) {
          const productIds = favData.map(f => f.productId);
          
          // Get full product details
          const { data: products, error: prodError } = await supabase
            .from('products')
            .select('*')
            .in('id', productIds);

          if (prodError) throw prodError;
          setFavorites(products || []);
        } else {
          setFavorites([]);
        }
      } catch (err) {
        console.error('Error fetching favorites:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [user, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest animate-pulse">Gathering your favorites...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-2xl border border-rose-100 mb-4 animate-bounce-subtle">
              <Heart className="w-4 h-4 fill-current" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Saved Items</span>
            </div>
            <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-none mb-2">My Favorites</h1>
            <p className="text-gray-500 font-medium text-lg">Your handpicked collection of fresh seasonal produce.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white px-6 py-4 rounded-[1.5rem] border border-gray-100 shadow-sm flex flex-col items-center">
              <span className="text-2xl font-black text-gray-900 leading-none">{favorites.length}</span>
              <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mt-1">Total Items</span>
            </div>
          </div>
        </div>

        {favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {favorites.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onClick={() => navigate(`/product/${product.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[3.5rem] p-16 md:p-24 border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col items-center text-center max-w-3xl mx-auto">
            <div className="w-32 h-32 bg-gray-50 rounded-[2.5rem] flex items-center justify-center mb-8 relative group">
              <Heart className="w-12 h-12 text-gray-200 group-hover:scale-110 group-hover:text-rose-200 transition-all duration-500" />
              <div className="absolute top-2 right-2 w-4 h-4 bg-emerald-100 rounded-full animate-ping" />
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-4">No Favorites Yet</h2>
            <p className="text-gray-500 font-medium text-lg leading-relaxed mb-10 max-w-md">
              Your favorites list is empty. Start exploring our organic collection and tap the heart icon to save items here!
            </p>
            <button 
              onClick={() => navigate('/products')}
              className="bg-emerald-600 hover:bg-[#0f172a] text-white px-10 py-5 rounded-[1.75rem] font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-200 hover:shadow-gray-300 flex items-center gap-3 group active:scale-95"
            >
              <ShoppingBag className="w-5 h-5 group-hover:-rotate-12 transition-transform" />
              Explore Marketplace
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
