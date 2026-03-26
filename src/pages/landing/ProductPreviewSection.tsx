import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { Product } from '../../utils/types';

const ProductPreviewSection: React.FC = () => {
  const [preview, setPreview] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchPreview = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .limit(4);

        if (error) throw error;
        setPreview(data || []);
      } catch (err) {
        console.error('Error fetching preview products:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPreview();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20 bg-gray-50/50">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  const freshnessColor = (pct: number) => {
    if (pct >= 90) return 'bg-emerald-500';
    if (pct >= 75) return 'bg-yellow-400';
    return 'bg-red-400';
  };

  return (
    <section id="fresh-arrivals" className="py-4 bg-gray-50/50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-6">
          <span className="inline-block bg-emerald-50 text-emerald-800 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Seasonal Picks
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            Today's Freshest Arrivals
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto text-lg">
            Hand-picked seasonal fruits delivered fresh — check freshness scores updated daily.
          </p>
        </div>

        {/* Product Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {preview.map((product, index) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group border border-gray-100"
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />

                {/* Freshness Badge */}
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl px-2.5 py-1 shadow-sm text-[10px] font-bold text-gray-700 flex items-center gap-1 border border-gray-100 uppercase tracking-tighter">
                  <span
                    className={`w-2 h-2 rounded-full ${freshnessColor(product.freshness)}`}
                  />
                  {product.freshness}% Fresh
                </div>

                {index % 2 === 0 ? (
                  <div className="absolute top-3 left-3 bg-amber-400 text-white text-[10px] font-black px-2.5 py-1 rounded-xl shadow-md uppercase tracking-wider">
                    Trending
                  </div>
                ) : (
                  <div className="absolute top-3 left-3 bg-rose-500 text-white text-[10px] font-black px-2.5 py-1 rounded-xl shadow-md uppercase tracking-wider">
                    Best Seller
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-900 text-base group-hover:text-emerald-600 transition-colors line-clamp-1">{product.name}</h3>
                  <div className="flex items-center text-amber-400">
                    <Star className="w-3 h-3 fill-current" />
                    <span className="text-[10px] font-bold text-gray-400 ml-1">4.8</span>
                  </div>
                </div>
                <p className="text-[10px] font-medium text-gray-400 mb-3 uppercase tracking-tight">{product.origin}</p>

                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xl font-black text-emerald-600">
                    ₹{Number(product.price).toFixed(2)}<span className="text-[10px] font-bold text-emerald-500/70 ml-0.5">/kg</span>
                  </span>
                  <Link
                    to="/signup"
                    className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white text-[10px] font-bold px-3 py-2 rounded-xl transition-all duration-300 shadow-md shadow-emerald-100 hover:shadow-lg transform active:scale-95 group/btn"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 group-hover/btn:animate-bounce" />
                    <span>Get Fresh</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-8">
          <Link
            to="/signup"
            onClick={() => sessionStorage.setItem('role', 'user')}
            className="inline-flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold px-10 py-4 rounded-2xl shadow-xl shadow-green-100 hover:shadow-2xl hover:shadow-green-200 transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 active:scale-95 group"
          >
            <span className="text-lg">Browse Our Full Harvest 🍎</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductPreviewSection;
