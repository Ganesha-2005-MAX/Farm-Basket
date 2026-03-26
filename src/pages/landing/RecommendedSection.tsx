import React, { useState, useEffect } from 'react';
import { Star, ShieldCheck, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { supabase } from '../../supabaseClient';
import { Product } from '../../utils/types';

// Type for UI-specific recommendation fields
interface UIRecommendation extends Product {
  label: string;
  icon: any;
}

const RecommendedSection: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [recommendations, setRecommendations] = useState<UIRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .or('is_hot.eq.true,is_seasonal.eq.true')
          .limit(3);

        if (error) throw error;

        // Map database products to UI structure with labels/icons
        const uiRecommendations = (data || []).map((p, idx) => ({
          ...p,
          label: idx % 2 === 0 ? 'Best for Immunity' : 'Energy Boost',
          icon: idx % 2 === 0 ? ShieldCheck : Zap
        }));

        setRecommendations(uiRecommendations as UIRecommendation[]);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  const handleViewRecommendations = () => {
    if (isAuthenticated) {
      navigate('/recommendations');
    } else {
      navigate('/login');
    }
  };

  const handleAddToPlan = (product: Product) => {
    if (isAuthenticated) {
      if (product) {
        addToCart(product);
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <section className="pt-0 pb-4 bg-gradient-to-b from-green-50 to-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <span className="inline-block bg-emerald-100 text-emerald-700 text-[10px] font-black px-4 py-1.5 rounded-full mb-4 tracking-widest uppercase">
              Smart Picks
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-6 leading-tight">
              Recommended <span className="text-emerald-600">for You</span>
            </h2>
            <p className="text-gray-700 text-lg font-bold leading-relaxed opacity-80">
              Based on seasonal peak and health benefits, these are our top choices for your wellness journey today.
            </p>
          </div>
          <button
            onClick={handleViewRecommendations}
            className="hidden md:flex items-center bg-green-100 text-green-700 px-5 py-2 rounded-full font-bold hover:bg-green-200 hover:scale-105 transition-all duration-300 shadow-sm"
          >
            <span className="text-sm">View Recommendations →</span>
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {recommendations.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group border border-gray-100"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="absolute top-4 left-4">
                    <div className={`flex items-center space-x-2 bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-white/20 transform -rotate-2 group-hover:rotate-0 transition-transform duration-500`}>
                      <item.icon className="w-4 h-4 text-emerald-500" />
                      <span className="text-[10px] font-black text-gray-900 uppercase tracking-tighter">{item.label}</span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 flex flex-col items-center text-center">
                  <h3 className="text-2xl font-black text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                    {item.name}
                  </h3>
                  <div className="flex items-center space-x-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-current" />
                    ))}
                    <span className="text-[10px] text-gray-400 font-black ml-2 uppercase tracking-widest">Top Rated</span>
                  </div>
                  <button 
                    onClick={() => handleAddToPlan(item)}
                    className="w-full bg-gray-50 text-gray-900 border border-gray-200 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all duration-500 shadow-sm hover:shadow-xl hover:shadow-emerald-200/50 transform active:scale-95"
                  >
                    Add to My Plan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecommendedSection;
