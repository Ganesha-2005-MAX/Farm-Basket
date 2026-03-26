import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import { Product } from '../utils/types';
import ProductCard from '../components/ProductCard';
import { Sparkles, Heart, ShieldCheck, Zap, ArrowLeft } from 'lucide-react';

const RecommendationsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [healthPicks, setHealthPicks] = useState<Product[]>([]);
  const [seasonalPicks, setSeasonalPicks] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setIsLoading(true);
        // Fetch high freshness (Immunity Boosters)
        const { data: healthData } = await supabase
          .from('products')
          .select('*')
          .gte('freshness', 90)
          .limit(3);
        
        // Fetch in-season (Seasonal Energy)
        const { data: seasonalData } = await supabase
          .from('products')
          .select('*')
          .eq('inSeason', true)
          .limit(3);

        setHealthPicks(healthData || []);
        setSeasonalPicks(seasonalData || []);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation / Header */}
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-emerald-600 font-bold transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>
          <div className="text-right">
            <h1 className="text-xl font-black text-gray-900">Personalized Picks</h1>
            <p className="text-sm text-gray-500 font-medium">For {user?.username || 'Freshness Seeker'}</p>
          </div>
        </div>

        {/* Hero Banner for Recommendations */}
        <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-[2.5rem] p-8 md:p-12 mb-12 text-white relative overflow-hidden shadow-2xl shadow-emerald-200">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-emerald-100" />
              <span className="text-xs font-black uppercase tracking-widest">AI Recommendations</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black mb-6 leading-tight">
              Your Daily <span className="text-emerald-200 text-shadow">Wellness</span> Harvest
            </h2>
            <p className="text-emerald-50 text-lg font-medium opacity-90 mb-8">
              We've analyzed your health goals and the morning's freshest arrivals to curate these perfect matches.
            </p>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-10 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl" />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest animate-pulse">Analyzing Freshness...</p>
          </div>
        ) : (
          <>
            {/* Section 1: Peak Freshness (Immunity) */}
            <div className="mb-16">
              <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
                <div>
                  <h3 className="text-2xl font-black text-gray-900 flex items-center">
                    <ShieldCheck className="w-6 h-6 text-emerald-500 mr-3" />
                    Immunity Boosters
                  </h3>
                  <p className="text-gray-500 font-medium text-sm mt-1">Highest freshness scores available today</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {healthPicks.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>

            {/* Section 2: Seasonal Favorites (Energy) */}
            <div className="mb-16">
              <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
                <div>
                  <h3 className="text-2xl font-black text-gray-900 flex items-center">
                    <Zap className="w-6 h-6 text-amber-500 mr-3" />
                    Seasonal Energy
                  </h3>
                  <p className="text-gray-500 font-medium text-sm mt-1">Best flavor profiles of the month</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {seasonalPicks.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Footer Insight */}
        <div className="bg-white border border-gray-100 rounded-3xl p-8 text-center shadow-sm">
          <div className="inline-flex p-4 bg-emerald-50 rounded-2xl mb-4 text-emerald-600">
            <Heart className="w-8 h-8" />
          </div>
          <h4 className="text-xl font-black text-gray-900 mb-2">Eating for Longevity</h4>
          <p className="text-gray-500 font-medium max-w-xl mx-auto">
            Did you know? Consistent consumption of variety in seasonal fruits can improve gut health by up to 40%. Keep harvesting health!
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecommendationsPage;
